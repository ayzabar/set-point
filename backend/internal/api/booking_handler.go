package api

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/SetPointSaaS/backend/internal/middleware"
	"github.com/SetPointSaaS/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

type BookingHandler struct {
	svc *service.BookingService
}

func NewBookingHandler(svc *service.BookingService) *BookingHandler {
	return &BookingHandler{svc: svc}
}

type lockRequest struct {
	CourtID     string `json:"court_id"`
	Date        string `json:"date"`
	StartTime   string `json:"start_time"`
	DurationMin int    `json:"duration_min"`
}

// POST /api/v1/bookings/lock
func (h *BookingHandler) Lock(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "not authenticated")
		return
	}

	var req lockRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if req.CourtID == "" || req.Date == "" || req.StartTime == "" {
		writeError(w, http.StatusBadRequest, "court_id, date, and start_time are required")
		return
	}

	result, err := h.svc.LockSlot(r.Context(), claims.Subject, req.CourtID, req.Date, req.StartTime, req.DurationMin)
	if err != nil {
		switch {
		case errors.Is(err, service.ErrSlotAlreadyLocked):
			writeError(w, http.StatusConflict, "slot is already locked by another user")
			return
		case errors.Is(err, service.ErrInvalidTimeFormat),
			errors.Is(err, service.ErrInvalidDate),
			errors.Is(err, service.ErrDateNotFuture),
			errors.Is(err, service.ErrInvalidDuration),
			errors.Is(err, service.ErrOutsideHours):
			writeError(w, http.StatusBadRequest, err.Error())
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to lock slot")
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{
		"status":        "locked",
		"client_secret": result.ClientSecret,
	})
}

// GET /api/v1/courts/{courtID}/availability?date=YYYY-MM-DD
func (h *BookingHandler) Availability(w http.ResponseWriter, r *http.Request) {
	courtID := chi.URLParam(r, "courtID")
	date := r.URL.Query().Get("date")

	if courtID == "" || date == "" {
		writeError(w, http.StatusBadRequest, "courtID and date are required")
		return
	}

	slots, err := h.svc.GetAvailability(r.Context(), courtID, date)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to fetch availability")
		return
	}

	writeJSON(w, http.StatusOK, slots)
}

// POST /api/v1/bookings/{bookingID}/cancel
func (h *BookingHandler) Cancel(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "not authenticated")
		return
	}

	bookingID := chi.URLParam(r, "bookingID")
	if bookingID == "" {
		writeError(w, http.StatusBadRequest, "bookingID is required")
		return
	}

	result, err := h.svc.CancelBooking(r.Context(), claims.Subject, claims.TenantID, bookingID)
	if err != nil {
		switch {
		case errors.Is(err, service.ErrBookingNotFound):
			writeError(w, http.StatusNotFound, "booking not found")
			return
		case errors.Is(err, service.ErrBookingNotOwner):
			writeError(w, http.StatusForbidden, "booking does not belong to you")
			return
		case errors.Is(err, service.ErrBookingNotCancellable):
			writeError(w, http.StatusConflict, "only confirmed bookings can be cancelled")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to cancel booking")
		return
	}

	writeJSON(w, http.StatusOK, result)
}
