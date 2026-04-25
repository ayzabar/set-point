package service

import (
	"context"
	"errors"
	"fmt"
	"math"
	"math/big"
	"regexp"
	"strconv"
	"strings"
	"time"

	"github.com/SetPointSaaS/backend/internal/repository"
	"github.com/SetPointSaaS/backend/internal/util"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/redis/go-redis/v9"
	"github.com/stripe/stripe-go/v76"
	"github.com/stripe/stripe-go/v76/paymentintent"
)

var (
	ErrSlotAlreadyLocked = errors.New("slot is already locked by another user")
	ErrLockNotOwned      = errors.New("lock expired or not owned by you")
	ErrInvalidTimeFormat = errors.New("start_time must be HH:MM")
	ErrDateNotFuture     = errors.New("date must be today or in the future")
	ErrOutsideHours      = errors.New("requested time is outside operating hours (08:00–22:00)")
	ErrInvalidDate       = errors.New("invalid date format, expected YYYY-MM-DD")
)

const (
	lockTTL      = 10 * time.Minute
	dayStartHour = 8
	dayEndHour   = 22

	// SCAN page size — 200 is small enough to be cheap, large enough to keep
	// round-trips down for typical court schedules.
	availabilityScanCount = 200

	webhookIdempotencyTTL = 24 * time.Hour
)

var hhmmPattern = regexp.MustCompile(`^([01]\d|2[0-3]):[0-5]\d$`)

type TimeSlotResult struct {
	StartTime string  `json:"startTime"`
	EndTime   string  `json:"endTime"`
	Status    string  `json:"status"`
	Price     float64 `json:"price"`
}

type LockResult struct {
	ClientSecret string `json:"client_secret"`
}

type BookingService struct {
	queries *repository.Queries
	pool    *pgxpool.Pool
	rdb     *redis.Client
	now     func() time.Time // injected for testing
}

func NewBookingService(q *repository.Queries, pool *pgxpool.Pool, rdb *redis.Client) *BookingService {
	return &BookingService{queries: q, pool: pool, rdb: rdb, now: time.Now}
}

// ValidateBookingTime enforces the same input rules used by the lock and
// availability paths so callers can fail fast with a 400.
func ValidateBookingTime(date, startTime string, now time.Time) error {
	if !hhmmPattern.MatchString(startTime) {
		return ErrInvalidTimeFormat
	}

	parsed, err := time.Parse("2006-01-02", date)
	if err != nil {
		return ErrInvalidDate
	}

	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
	if parsed.Before(today) {
		return ErrDateNotFuture
	}

	hour, _ := parseTime(startTime)
	if hour < dayStartHour || hour >= dayEndHour {
		return ErrOutsideHours
	}

	return nil
}

func lockKey(courtID, date, startTime string) string {
	return fmt.Sprintf("booking:lock:%s:%s:%s", courtID, date, startTime)
}

func lockKeyPrefix(courtID, date string) string {
	return fmt.Sprintf("booking:lock:%s:%s:", courtID, date)
}

// LockSlot acquires a Redis lock and creates a Stripe PaymentIntent.
func (s *BookingService) LockSlot(ctx context.Context, userID, courtID, date, startTime string) (*LockResult, error) {
	if err := ValidateBookingTime(date, startTime, s.now()); err != nil {
		return nil, err
	}

	key := lockKey(courtID, date, startTime)
	ok, err := s.rdb.SetNX(ctx, key, userID, lockTTL).Result()
	if err != nil {
		return nil, fmt.Errorf("redis error: %w", err)
	}
	if !ok {
		return nil, ErrSlotAlreadyLocked
	}

	// Fetch court for dynamic pricing
	courtUUID, err := util.ParseUUID(courtID)
	if err != nil {
		return nil, fmt.Errorf("invalid court ID: %w", err)
	}

	court, err := s.queries.GetCourtByID(ctx, courtUUID)
	if err != nil {
		// Rollback the lock on failure
		s.rdb.Del(ctx, key)
		return nil, fmt.Errorf("court not found: %w", err)
	}

	hourlyPrice := util.NumericToFloat(court.BaseHourlyPrice)
	endTime := calculateEndTime(startTime)
	amountCents := int64(math.Round(hourlyPrice * 100))

	// Create Stripe PaymentIntent
	params := &stripe.PaymentIntentParams{
		Amount:   stripe.Int64(amountCents),
		Currency: stripe.String(string(stripe.CurrencyTRY)),
		Metadata: map[string]string{
			"court_id":   courtID,
			"date":       date,
			"start_time": startTime,
			"end_time":   endTime,
			"user_id":    userID,
		},
		AutomaticPaymentMethods: &stripe.PaymentIntentAutomaticPaymentMethodsParams{
			Enabled: stripe.Bool(true),
		},
	}

	pi, err := paymentintent.New(params)
	if err != nil {
		// Rollback the lock on Stripe failure
		s.rdb.Del(ctx, key)
		return nil, fmt.Errorf("stripe payment intent: %w", err)
	}

	return &LockResult{ClientSecret: pi.ClientSecret}, nil
}

// GetAvailability merges Postgres bookings and Redis locks into a full-day slot grid.
func (s *BookingService) GetAvailability(ctx context.Context, courtID, date string) ([]TimeSlotResult, error) {
	courtUUID, err := util.ParseUUID(courtID)
	if err != nil {
		return nil, fmt.Errorf("invalid court ID: %w", err)
	}

	court, err := s.queries.GetCourtByID(ctx, courtUUID)
	if err != nil {
		return nil, fmt.Errorf("court not found: %w", err)
	}
	hourlyPrice := util.NumericToFloat(court.BaseHourlyPrice)

	dateParsed, err := time.Parse("2006-01-02", date)
	if err != nil {
		return nil, fmt.Errorf("invalid date: %w", err)
	}

	dayStart := time.Date(dateParsed.Year(), dateParsed.Month(), dateParsed.Day(), 0, 0, 0, 0, time.UTC)
	dayEnd := dayStart.Add(24 * time.Hour)

	pgBookings, err := s.queries.GetConfirmedBookingsForCourtDate(ctx, repository.GetConfirmedBookingsForCourtDateParams{
		CourtID:     courtUUID,
		StartTime:   pgtype.Timestamptz{Time: dayStart, Valid: true},
		StartTime_2: pgtype.Timestamptz{Time: dayEnd, Valid: true},
	})
	if err != nil {
		return nil, fmt.Errorf("db query error: %w", err)
	}

	bookedHours := make(map[int]string)
	for _, b := range pgBookings {
		if b.StartTime.Valid {
			h := b.StartTime.Time.UTC().Hour()
			bookedHours[h] = string(b.Status)
		}
	}

	lockedHours, err := s.scanLocks(ctx, courtID, date)
	if err != nil {
		return nil, fmt.Errorf("redis scan error: %w", err)
	}

	slots := make([]TimeSlotResult, 0, dayEndHour-dayStartHour)
	for h := dayStartHour; h < dayEndHour; h++ {
		startStr := fmt.Sprintf("%02d:00", h)
		endStr := fmt.Sprintf("%02d:00", h+1)

		status := "AVAILABLE"
		if s, ok := bookedHours[h]; ok {
			status = s
		} else if lockedHours[startStr] {
			status = "PENDING"
		}

		slots = append(slots, TimeSlotResult{
			StartTime: startStr,
			EndTime:   endStr,
			Status:    status,
			Price:     hourlyPrice,
		})
	}

	return slots, nil
}

// scanLocks returns the set of locked HH:MM start-times for (court, date)
// using a non-blocking Redis SCAN cursor. Replaces the prior O(N) `KEYS *`.
func (s *BookingService) scanLocks(ctx context.Context, courtID, date string) (map[string]bool, error) {
	prefix := lockKeyPrefix(courtID, date)
	pattern := prefix + "*"

	locked := make(map[string]bool)
	var cursor uint64
	for {
		keys, next, err := s.rdb.Scan(ctx, cursor, pattern, availabilityScanCount).Result()
		if err != nil {
			return nil, err
		}
		for _, k := range keys {
			if hhmm := lockKeyStartTime(k, prefix); hhmm != "" {
				locked[hhmm] = true
			}
		}
		if next == 0 {
			break
		}
		cursor = next
	}
	return locked, nil
}

// ConfirmBookingFromWebhook is called by the Stripe webhook after payment succeeds.
// It is idempotent: a second call with the same eventID is a no-op, and a duplicate
// (court_id, start_time) insert is also treated as success so Stripe stops retrying.
func (s *BookingService) ConfirmBookingFromWebhook(ctx context.Context, eventID, userID, courtID, date, startTime, endTime string) (string, error) {
	// Idempotency guard — short-circuit if we've already processed this Stripe event.
	if eventID != "" {
		ok, err := s.rdb.SetNX(ctx, "webhook:processed:"+eventID, "1", webhookIdempotencyTTL).Result()
		if err != nil {
			return "", fmt.Errorf("idempotency check: %w", err)
		}
		if !ok {
			return "", nil // already handled — caller should still 200 OK
		}
	}

	courtUUID, err := util.ParseUUID(courtID)
	if err != nil {
		return "", fmt.Errorf("invalid court ID: %w", err)
	}
	userUUID, err := util.ParseUUID(userID)
	if err != nil {
		return "", fmt.Errorf("invalid user ID: %w", err)
	}

	court, err := s.queries.GetCourtByID(ctx, courtUUID)
	if err != nil {
		return "", fmt.Errorf("court not found: %w", err)
	}
	hourlyPrice := util.NumericToFloat(court.BaseHourlyPrice)

	dateParsed, err := time.Parse("2006-01-02", date)
	if err != nil {
		return "", fmt.Errorf("invalid date: %w", err)
	}

	startH, startM := parseTime(startTime)
	endH, endM := parseTime(endTime)

	startTS := time.Date(dateParsed.Year(), dateParsed.Month(), dateParsed.Day(), startH, startM, 0, 0, time.UTC)
	endTS := time.Date(dateParsed.Year(), dateParsed.Month(), dateParsed.Day(), endH, endM, 0, 0, time.UTC)

	durationHours := endTS.Sub(startTS).Hours()
	if durationHours <= 0 {
		durationHours = 1
	}
	finalPrice := math.Round(hourlyPrice*durationHours*100) / 100

	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return "", fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback(ctx)

	qtx := s.queries.WithTx(tx)

	priceInt := new(big.Int).SetInt64(int64(math.Round(finalPrice * 100)))

	booking, err := qtx.CreateBooking(ctx, repository.CreateBookingParams{
		CourtID:   courtUUID,
		UserID:    userUUID,
		StartTime: pgtype.Timestamptz{Time: startTS, Valid: true},
		EndTime:   pgtype.Timestamptz{Time: endTS, Valid: true},
		Price: pgtype.Numeric{
			Int:   priceInt,
			Exp:   -2,
			Valid: true,
		},
		Status: repository.BookingStatusCONFIRMED,
	})
	if err != nil {
		// Treat duplicate-key violation as already-confirmed so Stripe gets a 2xx.
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			s.rdb.Del(ctx, lockKey(courtID, date, startTime))
			return "", nil
		}
		return "", fmt.Errorf("insert booking: %w", err)
	}

	if err := tx.Commit(ctx); err != nil {
		return "", fmt.Errorf("commit tx: %w", err)
	}

	// Delete the Redis lock
	key := lockKey(courtID, date, startTime)
	s.rdb.Del(ctx, key)

	return util.UUIDToString(booking.ID), nil
}

func calculateEndTime(startTime string) string {
	h, m := parseTime(startTime)
	return fmt.Sprintf("%02d:%02d", h+1, m)
}

// lockKeyStartTime extracts the HH:MM suffix from a Redis lock key, given the
// known prefix `booking:lock:<courtID>:<date>:`. Returns "" if the key does
// not match. This is robust to court IDs that may contain unusual characters.
func lockKeyStartTime(key, prefix string) string {
	if !strings.HasPrefix(key, prefix) {
		return ""
	}
	suffix := key[len(prefix):]
	if !hhmmPattern.MatchString(suffix) {
		return ""
	}
	return suffix
}

func parseTime(t string) (int, int) {
	parts := strings.SplitN(t, ":", 2)
	if len(parts) != 2 {
		return 0, 0
	}
	h, err1 := strconv.Atoi(parts[0])
	m, err2 := strconv.Atoi(parts[1])
	if err1 != nil || err2 != nil {
		return 0, 0
	}
	return h, m
}
