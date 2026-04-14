package service

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/SetPointSaaS/backend/internal/repository"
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

func (s *DashboardService) GetStats(ctx context.Context, tenantID string) (*StatsResult, error) {
	tid, err := parseUUID(tenantID)
	if err != nil {
		return nil, fmt.Errorf("invalid tenant ID: %w", err)
	}

	now := time.Now().UTC()
	monthStart := time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, time.UTC)
	monthEnd := monthStart.AddDate(0, 1, 0)

	row, err := s.queries.GetMonthlyRevenue(ctx, repository.GetMonthlyRevenueParams{
		TenantID:    tid,
		StartTime:   pgtype.Timestamptz{Time: monthStart, Valid: true},
		StartTime_2: pgtype.Timestamptz{Time: monthEnd, Valid: true},
	})
	if err != nil {
		return nil, fmt.Errorf("revenue query: %w", err)
	}

	rev := numericToFloat(row.TotalRevenue)

	return &StatsResult{
		TotalRevenue:  rev,
		TotalBookings: row.TotalBookings,
	}, nil
}

func (s *DashboardService) GetBookings(ctx context.Context, tenantID, status string) ([]BookingRow, error) {
	tid, err := parseUUID(tenantID)
	if err != nil {
		return nil, fmt.Errorf("invalid tenant ID: %w", err)
	}

	if status != "" {
		rows, err := s.queries.GetTenantBookingsByStatus(ctx, repository.GetTenantBookingsByStatusParams{
			TenantID: tid,
			Status:   repository.BookingStatus(status),
		})
		if err != nil {
			return nil, err
		}
		return mapBookingsByStatus(rows), nil
	}

	rows, err := s.queries.GetTenantBookings(ctx, tid)
	if err != nil {
		return nil, err
	}
	return mapBookings(rows), nil
}

func (s *DashboardService) BlockCourt(ctx context.Context, tenantID, userID, courtID, date, startTime, endTime string) (string, error) {
	tid, err := parseUUID(tenantID)
	if err != nil {
		return "", fmt.Errorf("invalid tenant ID: %w", err)
	}
	cid, err := parseUUID(courtID)
	if err != nil {
		return "", fmt.Errorf("invalid court ID: %w", err)
	}
	uid, err := parseUUID(userID)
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

	var sH, sM, eH, eM int
	fmt.Sscanf(startTime, "%d:%d", &sH, &sM)
	fmt.Sscanf(endTime, "%d:%d", &eH, &eM)

	startTS := time.Date(dateParsed.Year(), dateParsed.Month(), dateParsed.Day(), sH, sM, 0, 0, time.UTC)
	endTS := time.Date(dateParsed.Year(), dateParsed.Month(), dateParsed.Day(), eH, eM, 0, 0, time.UTC)

	booking, err := s.queries.CreateMaintenanceBlock(ctx, repository.CreateMaintenanceBlockParams{
		CourtID:   cid,
		UserID:    uid,
		StartTime: pgtype.Timestamptz{Time: startTS, Valid: true},
		EndTime:   pgtype.Timestamptz{Time: endTS, Valid: true},
	})
	if err != nil {
		return "", fmt.Errorf("create block: %w", err)
	}

	return uuidToString(booking.ID), nil
}

func numericToFloat(n pgtype.Numeric) float64 {
	f, err := n.Float64Value()
	if err != nil || !f.Valid {
		return 0
	}
	return f.Float64
}

func mapBookings(rows []repository.GetTenantBookingsRow) []BookingRow {
	result := make([]BookingRow, 0, len(rows))
	for _, r := range rows {
		result = append(result, BookingRow{
			BookingID: uuidToString(r.BookingID),
			StartTime: formatTimestamptz(r.StartTime),
			EndTime:   formatTimestamptz(r.EndTime),
			Price:     numericToFloat(r.Price),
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
			BookingID: uuidToString(r.BookingID),
			StartTime: formatTimestamptz(r.StartTime),
			EndTime:   formatTimestamptz(r.EndTime),
			Price:     numericToFloat(r.Price),
			Status:    string(r.Status),
			CourtName: r.CourtName,
			UserName:  r.UserName,
		})
	}
	return result
}

func formatTimestamptz(ts pgtype.Timestamptz) string {
	if !ts.Valid {
		return ""
	}
	return ts.Time.UTC().Format(time.RFC3339)
}
