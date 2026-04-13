package service

import (
	"context"
	"errors"
	"fmt"
	"math/big"
	"strings"
	"time"

	"github.com/SetPointSaaS/backend/internal/repository"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/redis/go-redis/v9"
)

var (
	ErrSlotAlreadyLocked = errors.New("slot is already locked by another user")
	ErrLockNotOwned      = errors.New("lock expired or not owned by you")
)

const (
	lockTTL        = 10 * time.Minute
	dayStartHour   = 8
	dayEndHour     = 22
	defaultPrice   = 150.00
)

type TimeSlotResult struct {
	StartTime string `json:"startTime"`
	EndTime   string `json:"endTime"`
	Status    string `json:"status"`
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

// LockSlot attempts to acquire a distributed lock on a time slot.
func (s *BookingService) LockSlot(ctx context.Context, userID, courtID, date, startTime string) error {
	key := lockKey(courtID, date, startTime)
	ok, err := s.rdb.SetNX(ctx, key, userID, lockTTL).Result()
	if err != nil {
		return fmt.Errorf("redis error: %w", err)
	}
	if !ok {
		return ErrSlotAlreadyLocked
	}
	return nil
}

// GetAvailability merges Postgres bookings and Redis locks into a full-day slot grid.
func (s *BookingService) GetAvailability(ctx context.Context, courtID, date string) ([]TimeSlotResult, error) {
	courtUUID, err := parseUUID(courtID)
	if err != nil {
		return nil, fmt.Errorf("invalid court ID: %w", err)
	}

	dateParsed, err := time.Parse("2006-01-02", date)
	if err != nil {
		return nil, fmt.Errorf("invalid date: %w", err)
	}

	dayStart := time.Date(dateParsed.Year(), dateParsed.Month(), dateParsed.Day(), 0, 0, 0, 0, time.UTC)
	dayEnd := dayStart.Add(24 * time.Hour)

	// 1. Fetch confirmed/maintenance bookings from Postgres
	pgBookings, err := s.queries.GetConfirmedBookingsForCourtDate(ctx, repository.GetConfirmedBookingsForCourtDateParams{
		CourtID:     courtUUID,
		StartTime:   pgtype.Timestamptz{Time: dayStart, Valid: true},
		StartTime_2: pgtype.Timestamptz{Time: dayEnd, Valid: true},
	})
	if err != nil {
		return nil, fmt.Errorf("db query error: %w", err)
	}

	// Build a set of booked hours from Postgres
	bookedHours := make(map[int]string) // hour -> status
	for _, b := range pgBookings {
		if b.StartTime.Valid {
			h := b.StartTime.Time.UTC().Hour()
			bookedHours[h] = string(b.Status)
		}
	}

	// 2. Fetch active Redis locks for this court+date
	lockPattern := fmt.Sprintf("booking:lock:%s:%s:*", courtID, date)
	lockedKeys, err := s.rdb.Keys(ctx, lockPattern).Result()
	if err != nil {
		return nil, fmt.Errorf("redis keys error: %w", err)
	}

	lockedHours := make(map[string]bool)
	for _, k := range lockedKeys {
		// key format: booking:lock:{courtID}:{date}:{HH:MM}
		// extract the time part
		parts := splitLockKey(k)
		if parts != "" {
			lockedHours[parts] = true
		}
	}

	// 3. Generate full-day grid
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
		})
	}

	return slots, nil
}

// ConfirmBooking verifies the Redis lock, writes to Postgres, and removes the lock.
func (s *BookingService) ConfirmBooking(ctx context.Context, userID, courtID, date, startTime, endTime string) (string, error) {
	key := lockKey(courtID, date, startTime)

	// 1. Verify lock ownership
	val, err := s.rdb.Get(ctx, key).Result()
	if err == redis.Nil {
		return "", ErrLockNotOwned
	}
	if err != nil {
		return "", fmt.Errorf("redis get error: %w", err)
	}
	if val != userID {
		return "", ErrLockNotOwned
	}

	// 2. Parse inputs
	courtUUID, err := parseUUID(courtID)
	if err != nil {
		return "", fmt.Errorf("invalid court ID: %w", err)
	}
	userUUID, err := parseUUID(userID)
	if err != nil {
		return "", fmt.Errorf("invalid user ID: %w", err)
	}

	dateParsed, err := time.Parse("2006-01-02", date)
	if err != nil {
		return "", fmt.Errorf("invalid date: %w", err)
	}

	startH, startM := parseTime(startTime)
	endH, endM := parseTime(endTime)

	startTS := time.Date(dateParsed.Year(), dateParsed.Month(), dateParsed.Day(), startH, startM, 0, 0, time.UTC)
	endTS := time.Date(dateParsed.Year(), dateParsed.Month(), dateParsed.Day(), endH, endM, 0, 0, time.UTC)

	// 3. Begin transaction
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return "", fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback(ctx)

	qtx := s.queries.WithTx(tx)

	priceBig := new(big.Float).SetFloat64(defaultPrice)
	priceInt, _ := priceBig.Int(nil)

	booking, err := qtx.CreateBooking(ctx, repository.CreateBookingParams{
		CourtID:   courtUUID,
		UserID:    userUUID,
		StartTime: pgtype.Timestamptz{Time: startTS, Valid: true},
		EndTime:   pgtype.Timestamptz{Time: endTS, Valid: true},
		Price: pgtype.Numeric{
			Int:   priceInt,
			Exp:   0,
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

	// 4. Delete the Redis lock
	s.rdb.Del(ctx, key)

	return uuidToString(booking.ID), nil
}

func splitLockKey(key string) string {
	// key format: booking:lock:{courtID}:{date}:{HH:MM}
	// Split by ":" gives: [booking, lock, courtID, date, HH, MM]
	// We need to reconstruct "HH:MM" from the last two segments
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
