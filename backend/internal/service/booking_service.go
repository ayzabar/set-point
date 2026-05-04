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
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/redis/go-redis/v9"
	"github.com/stripe/stripe-go/v76"
	"github.com/stripe/stripe-go/v76/paymentintent"
	"github.com/stripe/stripe-go/v76/refund"
)

var (
	ErrSlotAlreadyLocked  = errors.New("slot is already locked by another user")
	ErrLockNotOwned       = errors.New("lock expired or not owned by you")
	ErrInvalidTimeFormat  = errors.New("start_time must be HH:MM")
	ErrDateNotFuture      = errors.New("date must be today or in the future")
	ErrOutsideHours       = errors.New("requested time is outside operating hours")
	ErrInvalidDate        = errors.New("invalid date format, expected YYYY-MM-DD")
	ErrInvalidDuration    = errors.New("duration_min must be one of 30, 60, 90, 120")
	ErrBookingNotFound    = errors.New("booking not found")
	ErrBookingNotOwner    = errors.New("booking does not belong to this user")
	ErrBookingNotCancellable = errors.New("only confirmed bookings can be cancelled")
)

const (
	lockTTL              = 10 * time.Minute
	defaultDayStartHour  = 8
	defaultDayEndHour    = 22
	defaultDurationMin   = 60
	availabilityScanCount = 200
	webhookIdempotencyTTL = 24 * time.Hour
)

// allowedDurations are the slot lengths the booking flow supports.
var allowedDurations = map[int]struct{}{
	30: {}, 60: {}, 90: {}, 120: {},
}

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

type CancelResult struct {
	BookingID string `json:"booking_id"`
	Refunded  bool   `json:"refunded"`
}

type BookingService struct {
	queries  *repository.Queries
	pool     *pgxpool.Pool
	rdb      *redis.Client
	currency string           // ISO 4217 lowercase, e.g. "try", "eur"
	now      func() time.Time // injected for testing
}

func NewBookingService(q *repository.Queries, pool *pgxpool.Pool, rdb *redis.Client, currency string) *BookingService {
	if currency == "" {
		currency = string(stripe.CurrencyTRY)
	}
	return &BookingService{
		queries:  q,
		pool:     pool,
		rdb:      rdb,
		currency: strings.ToLower(currency),
		now:      time.Now,
	}
}

// ValidateBookingTime enforces the same input rules used by the lock and
// availability paths so callers can fail fast with a 400. Operating hours
// default to 08:00–22:00 if openHour/closeHour are zero — callers that have
// loaded per-tenant hours should pass them explicitly.
func ValidateBookingTime(date, startTime string, durationMin, openHour, closeHour int, now time.Time) error {
	if !hhmmPattern.MatchString(startTime) {
		return ErrInvalidTimeFormat
	}

	if _, ok := allowedDurations[durationMin]; !ok {
		return ErrInvalidDuration
	}

	parsed, err := time.Parse("2006-01-02", date)
	if err != nil {
		return ErrInvalidDate
	}

	// Compare against the UTC calendar date so the validation window matches
	// `GetAvailability`, which always queries the day in UTC. Using
	// `now.Location()` here would let a server in UTC+offset accept (or reject)
	// a date that disagrees with the availability grid by ±1 day.
	nowUTC := now.UTC()
	today := time.Date(nowUTC.Year(), nowUTC.Month(), nowUTC.Day(), 0, 0, 0, 0, time.UTC)
	if parsed.Before(today) {
		return ErrDateNotFuture
	}

	if openHour == 0 && closeHour == 0 {
		openHour, closeHour = defaultDayStartHour, defaultDayEndHour
	}

	startH, startM := parseTime(startTime)
	startMinutes := startH*60 + startM
	endMinutes := startMinutes + durationMin
	if startMinutes < openHour*60 || endMinutes > closeHour*60 {
		return fmt.Errorf("%w (%02d:00–%02d:00)", ErrOutsideHours, openHour, closeHour)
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
func (s *BookingService) LockSlot(ctx context.Context, userID, courtID, date, startTime string, durationMin int) (*LockResult, error) {
	if durationMin == 0 {
		durationMin = defaultDurationMin
	}

	courtUUID, err := util.ParseUUID(courtID)
	if err != nil {
		return nil, fmt.Errorf("invalid court ID: %w", err)
	}

	hours, err := s.tenantHoursForCourt(ctx, courtUUID)
	if err != nil {
		return nil, err
	}

	if err := ValidateBookingTime(date, startTime, durationMin, hours.open, hours.close, s.now()); err != nil {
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

	court, err := s.queries.GetCourtByID(ctx, courtUUID)
	if err != nil {
		s.rdb.Del(ctx, key)
		return nil, fmt.Errorf("court not found: %w", err)
	}

	hourlyPrice := util.NumericToFloat(court.BaseHourlyPrice)
	endTime := calculateEndTime(startTime, durationMin)
	totalPrice := hourlyPrice * float64(durationMin) / 60.0
	amountCents := int64(math.Round(totalPrice * 100))

	params := &stripe.PaymentIntentParams{
		Amount:   stripe.Int64(amountCents),
		Currency: stripe.String(s.currency),
		Metadata: map[string]string{
			"court_id":     courtID,
			"date":         date,
			"start_time":   startTime,
			"end_time":     endTime,
			"user_id":      userID,
			"duration_min": strconv.Itoa(durationMin),
		},
		AutomaticPaymentMethods: &stripe.PaymentIntentAutomaticPaymentMethodsParams{
			Enabled: stripe.Bool(true),
		},
	}

	pi, err := paymentintent.New(params)
	if err != nil {
		s.rdb.Del(ctx, key)
		return nil, fmt.Errorf("stripe payment intent: %w", err)
	}

	return &LockResult{ClientSecret: pi.ClientSecret}, nil
}

// GetAvailability merges Postgres bookings and Redis locks into a slot grid
// sized to the tenant's operating hours.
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

	hours, err := s.tenantHoursForCourt(ctx, courtUUID)
	if err != nil {
		return nil, err
	}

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

	slots := make([]TimeSlotResult, 0, hours.close-hours.open)
	for h := hours.open; h < hours.close; h++ {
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
func (s *BookingService) ConfirmBookingFromWebhook(ctx context.Context, eventID, paymentIntentID, userID, courtID, date, startTime, endTime string) (string, error) {
	if eventID != "" {
		ok, err := s.rdb.SetNX(ctx, "webhook:processed:"+eventID, "1", webhookIdempotencyTTL).Result()
		if err != nil {
			return "", fmt.Errorf("idempotency check: %w", err)
		}
		if !ok {
			return "", nil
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

	piColumn := pgtype.Text{}
	if paymentIntentID != "" {
		piColumn = pgtype.Text{String: paymentIntentID, Valid: true}
	}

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
		Status:                repository.BookingStatusCONFIRMED,
		StripePaymentIntentID: piColumn,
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

	// PI is now persisted on the booking row itself (R-37) — no Redis write
	// needed. Refunds at cancel time read from `bookings.stripe_payment_intent_id`.

	s.rdb.Del(ctx, lockKey(courtID, date, startTime))

	return util.UUIDToString(booking.ID), nil
}

// CancelBooking marks a CONFIRMED booking as CANCELLED, releases any Redis
// lock for that slot, and best-effort issues a Stripe refund using the
// PaymentIntent ID persisted on the booking row (R-37). Only the booking
// owner may cancel.
func (s *BookingService) CancelBooking(ctx context.Context, userID, tenantID, bookingID string) (*CancelResult, error) {
	uid, err := util.ParseUUID(userID)
	if err != nil {
		return nil, fmt.Errorf("invalid user ID: %w", err)
	}
	bid, err := util.ParseUUID(bookingID)
	if err != nil {
		return nil, fmt.Errorf("invalid booking ID: %w", err)
	}

	booking, err := s.queries.GetBookingByID(ctx, bid)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrBookingNotFound
		}
		return nil, fmt.Errorf("get booking: %w", err)
	}

	if booking.UserID != uid {
		// Owner check — fall through to a tenant authorization path
		var isTenantAdmin bool
		if tenantID != "" {
			tID, err := util.ParseUUID(tenantID)
			if err == nil {
				_, err = s.queries.VerifyCourtOwnership(ctx, repository.VerifyCourtOwnershipParams{
					ID:       booking.CourtID,
					TenantID: tID,
				})
				if err == nil {
					isTenantAdmin = true
				}
			}
		}

		if !isTenantAdmin {
			return nil, ErrBookingNotOwner
		}
	}

	if booking.Status != repository.BookingStatusCONFIRMED {
		return nil, ErrBookingNotCancellable
	}

	updated, err := s.queries.CancelBooking(ctx, bid)
	if err != nil {
		// CancelBooking has WHERE status = 'CONFIRMED'; a no-row result means
		// someone raced us and already changed the status.
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrBookingNotCancellable
		}
		return nil, fmt.Errorf("cancel booking: %w", err)
	}

	// Release any lingering Redis lock for this slot. We compute it from the
	// stored start_time so cancellations work even if the lock had already
	// expired or been deleted.
	if updated.StartTime.Valid {
		startStr := updated.StartTime.Time.UTC().Format("15:04")
		dateStr := updated.StartTime.Time.UTC().Format("2006-01-02")
		s.rdb.Del(ctx, lockKey(util.UUIDToString(updated.CourtID), dateStr, startStr))
	}

	// Best-effort Stripe refund. Skipped silently if Stripe key is unset
	// (sandbox/dev) or the booking has no PaymentIntent on file (e.g. legacy
	// rows created before column 010).
	refunded := false
	if stripe.Key != "" && updated.StripePaymentIntentID.Valid && updated.StripePaymentIntentID.String != "" {
		if _, refErr := refund.New(&stripe.RefundParams{
			PaymentIntent: stripe.String(updated.StripePaymentIntentID.String),
		}); refErr == nil {
			refunded = true
		}
	}

	return &CancelResult{
		BookingID: util.UUIDToString(updated.ID),
		Refunded:  refunded,
	}, nil
}

type tenantHours struct{ open, close int }

func (s *BookingService) tenantHoursForCourt(ctx context.Context, courtID pgtype.UUID) (tenantHours, error) {
	row, err := s.queries.GetTenantHoursByCourt(ctx, courtID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return tenantHours{}, fmt.Errorf("court not found")
		}
		return tenantHours{}, fmt.Errorf("load tenant hours: %w", err)
	}
	return tenantHours{open: int(row.OpeningHour), close: int(row.ClosingHour)}, nil
}

// calculateEndTime returns the slot's end time given a duration in minutes.
func calculateEndTime(startTime string, durationMin int) string {
	if durationMin <= 0 {
		durationMin = defaultDurationMin
	}
	h, m := parseTime(startTime)
	total := h*60 + m + durationMin
	return fmt.Sprintf("%02d:%02d", total/60, total%60)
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
