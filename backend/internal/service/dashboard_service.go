package service

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/SetPointSaaS/backend/internal/repository"
	"github.com/SetPointSaaS/backend/internal/util"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

var (
	ErrCourtNotOwned = errors.New("court does not belong to this tenant")
)

type StatsResult struct {
	TotalRevenue  float64 `json:"total_revenue"`
	TotalBookings int64   `json:"total_bookings"`
}

type BookingRow struct {
	BookingID string  `json:"booking_id"`
	StartTime string  `json:"start_time"`
	EndTime   string  `json:"end_time"`
	Price     float64 `json:"price"`
	Status    string  `json:"status"`
	CourtName string  `json:"court_name"`
	UserName  string  `json:"user_name"`
}

type DashboardService struct {
	queries *repository.Queries
}

func NewDashboardService(q *repository.Queries) *DashboardService {
	return &DashboardService{queries: q}
}

// GetStats returns revenue and booking counts for an optional [from, to)
// window. Empty `from` and `to` default to the current calendar month so
// existing callers keep working unchanged.
func (s *DashboardService) GetStats(ctx context.Context, tenantID, from, to string) (*StatsResult, error) {
	tid, err := util.ParseUUID(tenantID)
	if err != nil {
		return nil, fmt.Errorf("invalid tenant ID: %w", err)
	}

	start, end, err := resolveStatsRange(from, to, time.Now().UTC())
	if err != nil {
		return nil, err
	}

	row, err := s.queries.GetMonthlyRevenue(ctx, repository.GetMonthlyRevenueParams{
		TenantID:    tid,
		StartTime:   pgtype.Timestamptz{Time: start, Valid: true},
		StartTime_2: pgtype.Timestamptz{Time: end, Valid: true},
	})
	if err != nil {
		return nil, fmt.Errorf("revenue query: %w", err)
	}

	return &StatsResult{
		TotalRevenue:  util.NumericToFloat(row.TotalRevenue),
		TotalBookings: row.TotalBookings,
	}, nil
}

// resolveStatsRange parses YYYY-MM-DD bounds. If either is empty, both fall
// back to the current calendar month. The returned window is [start, end)
// in UTC; `to` is treated as exclusive at end-of-day (i.e. +24h).
func resolveStatsRange(from, to string, now time.Time) (time.Time, time.Time, error) {
	if from == "" && to == "" {
		monthStart := time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, time.UTC)
		return monthStart, monthStart.AddDate(0, 1, 0), nil
	}
	if from == "" || to == "" {
		return time.Time{}, time.Time{}, fmt.Errorf("both 'from' and 'to' must be supplied (YYYY-MM-DD)")
	}

	start, err := time.Parse("2006-01-02", from)
	if err != nil {
		return time.Time{}, time.Time{}, fmt.Errorf("invalid 'from' date: %w", err)
	}
	end, err := time.Parse("2006-01-02", to)
	if err != nil {
		return time.Time{}, time.Time{}, fmt.Errorf("invalid 'to' date: %w", err)
	}
	if !end.After(start) {
		return time.Time{}, time.Time{}, fmt.Errorf("'to' must be after 'from'")
	}
	// Inclusive end-of-day: bump to next midnight.
	end = end.AddDate(0, 0, 1)
	return start, end, nil
}

type BookingsList struct {
	Items []BookingRow `json:"items"`
	Meta  PageMeta     `json:"meta"`
}

func (s *DashboardService) GetBookings(ctx context.Context, tenantID, status string, page, limit int) (BookingsList, error) {
	tid, err := util.ParseUUID(tenantID)
	if err != nil {
		return BookingsList{}, fmt.Errorf("invalid tenant ID: %w", err)
	}

	page, limit = normalizePage(page, limit)
	offset := int32((page - 1) * limit)

	if status != "" {
		rows, err := s.queries.GetTenantBookingsByStatus(ctx, repository.GetTenantBookingsByStatusParams{
			TenantID: tid,
			Status:   repository.BookingStatus(status),
			Limit:    int32(limit),
			Offset:   offset,
		})
		if err != nil {
			return BookingsList{}, err
		}
		total, err := s.queries.CountTenantBookingsByStatus(ctx, repository.CountTenantBookingsByStatusParams{
			TenantID: tid,
			Status:   repository.BookingStatus(status),
		})
		if err != nil {
			return BookingsList{}, err
		}
		return BookingsList{
			Items: mapBookingsByStatus(rows),
			Meta:  buildPageMeta(page, limit, total),
		}, nil
	}

	rows, err := s.queries.GetTenantBookings(ctx, repository.GetTenantBookingsParams{
		TenantID: tid,
		Limit:    int32(limit),
		Offset:   offset,
	})
	if err != nil {
		return BookingsList{}, err
	}
	total, err := s.queries.CountTenantBookings(ctx, tid)
	if err != nil {
		return BookingsList{}, err
	}
	return BookingsList{
		Items: mapBookings(rows),
		Meta:  buildPageMeta(page, limit, total),
	}, nil
}

func (s *DashboardService) BlockCourt(ctx context.Context, tenantID, userID, courtID, date, startTime, endTime string) (string, error) {
	tid, err := util.ParseUUID(tenantID)
	if err != nil {
		return "", fmt.Errorf("invalid tenant ID: %w", err)
	}
	cid, err := util.ParseUUID(courtID)
	if err != nil {
		return "", fmt.Errorf("invalid court ID: %w", err)
	}
	uid, err := util.ParseUUID(userID)
	if err != nil {
		return "", fmt.Errorf("invalid user ID: %w", err)
	}

	// Verify ownership
	_, err = s.queries.VerifyCourtOwnership(ctx, repository.VerifyCourtOwnershipParams{
		ID:       cid,
		TenantID: tid,
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return "", ErrCourtNotOwned
		}
		return "", fmt.Errorf("ownership check: %w", err)
	}

	// Parse date/time
	dateParsed, err := time.Parse("2006-01-02", date)
	if err != nil {
		return "", fmt.Errorf("invalid date: %w", err)
	}

	if !hhmmPattern.MatchString(startTime) {
		return "", fmt.Errorf("invalid start_time, expected HH:MM")
	}
	if !hhmmPattern.MatchString(endTime) {
		return "", fmt.Errorf("invalid end_time, expected HH:MM")
	}

	sH, sM := parseTime(startTime)
	eH, eM := parseTime(endTime)

	startTS := time.Date(dateParsed.Year(), dateParsed.Month(), dateParsed.Day(), sH, sM, 0, 0, time.UTC)
	endTS := time.Date(dateParsed.Year(), dateParsed.Month(), dateParsed.Day(), eH, eM, 0, 0, time.UTC)

	if !endTS.After(startTS) {
		return "", fmt.Errorf("end_time must be after start_time")
	}

	booking, err := s.queries.CreateMaintenanceBlock(ctx, repository.CreateMaintenanceBlockParams{
		CourtID:   cid,
		UserID:    uid,
		StartTime: pgtype.Timestamptz{Time: startTS, Valid: true},
		EndTime:   pgtype.Timestamptz{Time: endTS, Valid: true},
	})
	if err != nil {
		return "", fmt.Errorf("create block: %w", err)
	}

	return util.UUIDToString(booking.ID), nil
}

func mapBookings(rows []repository.GetTenantBookingsRow) []BookingRow {
	result := make([]BookingRow, 0, len(rows))
	for _, r := range rows {
		result = append(result, BookingRow{
			BookingID: util.UUIDToString(r.BookingID),
			StartTime: util.FormatTimestamp(r.StartTime),
			EndTime:   util.FormatTimestamp(r.EndTime),
			Price:     util.NumericToFloat(r.Price),
			Status:    string(r.Status),
			CourtName: r.CourtName,
			UserName:  r.UserName,
		})
	}
	return result
}

func mapBookingsByStatus(rows []repository.GetTenantBookingsByStatusRow) []BookingRow {
	result := make([]BookingRow, 0, len(rows))
	for _, r := range rows {
		result = append(result, BookingRow{
			BookingID: util.UUIDToString(r.BookingID),
			StartTime: util.FormatTimestamp(r.StartTime),
			EndTime:   util.FormatTimestamp(r.EndTime),
			Price:     util.NumericToFloat(r.Price),
			Status:    string(r.Status),
			CourtName: r.CourtName,
			UserName:  r.UserName,
		})
	}
	return result
}

