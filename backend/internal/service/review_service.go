package service

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/SetPointSaaS/backend/internal/repository"
	"github.com/SetPointSaaS/backend/internal/util"
)

var (
	ErrAlreadyReviewed    = errors.New("booking already reviewed")
	ErrBookingNotOwned    = errors.New("booking does not belong to this user")
	ErrBookingNotComplete = errors.New("can only review confirmed bookings")
)

type ReviewRow struct {
	ID         string `json:"id"`
	Rating     int32  `json:"rating"`
	Comment    string `json:"comment"`
	CreatedAt  string `json:"createdAt"`
	UserName   string `json:"userName"`
	UserAvatar string `json:"userAvatar"`
}

type UserBookingRow struct {
	BookingID   string  `json:"id"`
	StartTime   string  `json:"startTime"`
	EndTime     string  `json:"endTime"`
	Price       float64 `json:"price"`
	Status      string  `json:"status"`
	CourtName   string  `json:"courtName"`
	TenantName  string  `json:"tenantName"`
	TenantID    string  `json:"tenantId"`
	HasReviewed bool    `json:"hasReviewed"`
}

type ReviewService struct {
	queries *repository.Queries
}

func NewReviewService(q *repository.Queries) *ReviewService {
	return &ReviewService{queries: q}
}

func (s *ReviewService) ListByTenant(ctx context.Context, tenantIDStr string) ([]ReviewRow, error) {
	tid, err := util.ParseUUID(tenantIDStr)
	if err != nil {
		return nil, fmt.Errorf("invalid tenant ID: %w", err)
	}

	rows, err := s.queries.ListReviewsByTenant(ctx, tid)
	if err != nil {
		return nil, err
	}

	result := make([]ReviewRow, 0, len(rows))
	for _, r := range rows {
		result = append(result, ReviewRow{
			ID:         util.UUIDToString(r.ID),
			Rating:     r.Rating,
			Comment:    r.Comment,
			CreatedAt:  util.FormatTimestamp(r.CreatedAt),
			UserName:   r.UserName,
			UserAvatar: r.UserAvatar,
		})
	}
	return result, nil
}

func (s *ReviewService) Create(ctx context.Context, userIDStr, bookingIDStr string, rating int32, comment string) (repository.Review, error) {
	uid, err := util.ParseUUID(userIDStr)
	if err != nil {
		return repository.Review{}, fmt.Errorf("invalid user ID: %w", err)
	}
	bid, err := util.ParseUUID(bookingIDStr)
	if err != nil {
		return repository.Review{}, fmt.Errorf("invalid booking ID: %w", err)
	}

	// Fetch booking to validate ownership and status
	booking, err := s.queries.GetBookingByID(ctx, bid)
	if err != nil {
		return repository.Review{}, fmt.Errorf("booking not found: %w", err)
	}

	if util.UUIDToString(booking.UserID) != userIDStr {
		return repository.Review{}, ErrBookingNotOwned
	}

	if booking.Status != repository.BookingStatusCONFIRMED {
		return repository.Review{}, ErrBookingNotComplete
	}

	// Check for duplicate review
	reviewed, err := s.queries.HasUserReviewedBooking(ctx, bid)
	if err != nil {
		return repository.Review{}, fmt.Errorf("review check: %w", err)
	}
	if reviewed {
		return repository.Review{}, ErrAlreadyReviewed
	}

	// Get the tenant ID from the court
	court, err := s.queries.GetCourtByID(ctx, booking.CourtID)
	if err != nil {
		return repository.Review{}, fmt.Errorf("court not found: %w", err)
	}

	review, err := s.queries.CreateReview(ctx, repository.CreateReviewParams{
		BookingID: bid,
		UserID:    uid,
		TenantID:  court.TenantID,
		Rating:    rating,
		Comment:   comment,
	})
	if err != nil {
		return repository.Review{}, fmt.Errorf("create review: %w", err)
	}

	// Recalculate the tenant's average rating
	if err := s.queries.RecalcTenantRating(ctx, court.TenantID); err != nil {
		return repository.Review{}, fmt.Errorf("recalc tenant rating: %w", err)
	}

	return review, nil
}

func (s *ReviewService) GetUserBookings(ctx context.Context, userIDStr string) ([]UserBookingRow, error) {
	uid, err := util.ParseUUID(userIDStr)
	if err != nil {
		return nil, fmt.Errorf("invalid user ID: %w", err)
	}

	rows, err := s.queries.GetUserBookings(ctx, uid)
	if err != nil {
		return nil, err
	}

	now := time.Now().UTC()
	result := make([]UserBookingRow, 0, len(rows))
	for _, r := range rows {
		uiStatus := "COMPLETED"
		if r.StartTime.Valid && r.StartTime.Time.After(now) {
			uiStatus = "UPCOMING"
		}
		result = append(result, UserBookingRow{
			BookingID:   util.UUIDToString(r.BookingID),
			StartTime:   util.FormatTimestamp(r.StartTime),
			EndTime:     util.FormatTimestamp(r.EndTime),
			Price:       util.NumericToFloat(r.Price),
			Status:      uiStatus,
			CourtName:   r.CourtName,
			TenantName:  r.TenantName,
			TenantID:    util.UUIDToString(r.TenantID),
			HasReviewed: r.HasReviewed,
		})
	}
	return result, nil
}

