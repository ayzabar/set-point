package service

import (
	"context"
	"errors"
	"fmt"
	"math"
	"math/big"
	"strings"
	"time"

	"github.com/SetPointSaaS/backend/internal/repository"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/redis/go-redis/v9"
	"github.com/stripe/stripe-go/v76"
	"github.com/stripe/stripe-go/v76/paymentintent"
)

var (
	ErrSlotAlreadyLocked = errors.New("slot is already locked by another user")
	ErrLockNotOwned      = errors.New("lock expired or not owned by you")
)

const (
	lockTTL      = 10 * time.Minute
	dayStartHour = 8
	dayEndHour   = 22
)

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
}

func NewBookingService(q *repository.Queries, pool *pgxpool.Pool, rdb *redis.Client) *BookingService {
	return &BookingService{queries: q, pool: pool, rdb: rdb}
}

func lockKey(courtID, date, startTime string) string {
	return fmt.Sprintf("booking:lock:%s:%s:%s", courtID, date, startTime)
}

// LockSlot acquires a Redis lock and creates a Stripe PaymentIntent.
func (s *BookingService) LockSlot(ctx context.Context, userID, courtID, date, startTime string) (*LockResult, error) {
	key := lockKey(courtID, date, startTime)
	ok, err := s.rdb.SetNX(ctx, key, userID, lockTTL).Result()
	if err != nil {
		return nil, fmt.Errorf("redis error: %w", err)
	}
	if !ok {
		return nil, ErrSlotAlreadyLocked
	}

	// Fetch court for dynamic pricing
	courtUUID, err := parseUUID(courtID)
	if err != nil {
		return nil, fmt.Errorf("invalid court ID: %w", err)
	}

	court, err := s.queries.GetCourtByID(ctx, courtUUID)
	if err != nil {
		// Rollback the lock on failure
		s.rdb.Del(ctx, key)
		return nil, fmt.Errorf("court not found: %w", err)
	}

	hourlyPrice := numericToFloat(court.BaseHourlyPrice)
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
	courtUUID, err := parseUUID(courtID)
	if err != nil {
		return nil, fmt.Errorf("invalid court ID: %w", err)
	}

	court, err := s.queries.GetCourtByID(ctx, courtUUID)
	if err != nil {
		return nil, fmt.Errorf("court not found: %w", err)
	}
	hourlyPrice := numericToFloat(court.BaseHourlyPrice)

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

	lockPattern := fmt.Sprintf("booking:lock:%s:%s:*", courtID, date)
	lockedKeys, err := s.rdb.Keys(ctx, lockPattern).Result()
	if err != nil {
		return nil, fmt.Errorf("redis keys error: %w", err)
	}

	lockedHours := make(map[string]bool)
	for _, k := range lockedKeys {
		parts := splitLockKey(k)
		if parts != "" {
			lockedHours[parts] = true
		}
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

// ConfirmBookingFromWebhook is called by the Stripe webhook after payment succeeds.
// It skips Redis lock ownership checks since Stripe has already verified payment.
func (s *BookingService) ConfirmBookingFromWebhook(ctx context.Context, userID, courtID, date, startTime, endTime string) (string, error) {
	courtUUID, err := parseUUID(courtID)
	if err != nil {
		return "", fmt.Errorf("invalid court ID: %w", err)
	}
	userUUID, err := parseUUID(userID)
	if err != nil {
		return "", fmt.Errorf("invalid user ID: %w", err)
	}

	court, err := s.queries.GetCourtByID(ctx, courtUUID)
	if err != nil {
		return "", fmt.Errorf("court not found: %w", err)
	}
	hourlyPrice := numericToFloat(court.BaseHourlyPrice)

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
		return "", fmt.Errorf("insert booking: %w", err)
	}

	if err := tx.Commit(ctx); err != nil {
		return "", fmt.Errorf("commit tx: %w", err)
	}

	// Delete the Redis lock
	key := lockKey(courtID, date, startTime)
	s.rdb.Del(ctx, key)

	return uuidToString(booking.ID), nil
}

func calculateEndTime(startTime string) string {
	h, m := parseTime(startTime)
	return fmt.Sprintf("%02d:%02d", h+1, m)
}

func splitLockKey(key string) string {
	parts := strings.Split(key, ":")
	if len(parts) < 6 {
		return ""
	}
	return parts[len(parts)-2] + ":" + parts[len(parts)-1]
}

func parseTime(t string) (int, int) {
	var h, m int
	fmt.Sscanf(t, "%d:%d", &h, &m)
	return h, m
}

func parseUUID(s string) (pgtype.UUID, error) {
	var u pgtype.UUID
	err := u.Scan(s)
	return u, err
}
