package api

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/SetPointSaaS/backend/internal/middleware"
	"github.com/SetPointSaaS/backend/internal/service"
	"github.com/SetPointSaaS/backend/internal/util"
	"github.com/go-chi/chi/v5"
)

type ReviewHandler struct {
	svc *service.ReviewService
}

func NewReviewHandler(svc *service.ReviewService) *ReviewHandler {
	return &ReviewHandler{svc: svc}
}

// GET /api/v1/tenants/{tenantID}/reviews
func (h *ReviewHandler) ListByTenant(w http.ResponseWriter, r *http.Request) {
	tenantID := chi.URLParam(r, "tenantID")

	reviews, err := h.svc.ListByTenant(r.Context(), tenantID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to fetch reviews")
		return
	}

	writeJSON(w, http.StatusOK, reviews)
}

type createReviewRequest struct {
	Rating  int32  `json:"rating"`
	Comment string `json:"comment"`
}

// POST /api/v1/bookings/{bookingID}/reviews
func (h *ReviewHandler) Create(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "not authenticated")
		return
	}

	bookingID := chi.URLParam(r, "bookingID")

	var req createReviewRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if req.Rating < 1 || req.Rating > 5 {
		writeError(w, http.StatusBadRequest, "rating must be between 1 and 5")
		return
	}

	review, err := h.svc.Create(r.Context(), claims.Subject, bookingID, req.Rating, req.Comment)
	if err != nil {
		if errors.Is(err, service.ErrAlreadyReviewed) {
			writeError(w, http.StatusConflict, "booking already reviewed")
			return
		}
		if errors.Is(err, service.ErrBookingNotOwned) {
			writeError(w, http.StatusForbidden, "booking does not belong to you")
			return
		}
		if errors.Is(err, service.ErrBookingNotComplete) {
			writeError(w, http.StatusBadRequest, "can only review confirmed bookings")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to create review")
		return
	}

	writeJSON(w, http.StatusCreated, map[string]string{
		"id": util.UUIDToString(review.ID),
	})
}

// GET /api/v1/bookings/me
func (h *ReviewHandler) UserBookings(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "not authenticated")
		return
	}

	bookings, err := h.svc.GetUserBookings(r.Context(), claims.Subject)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to fetch bookings")
		return
	}

	writeJSON(w, http.StatusOK, bookings)
}
