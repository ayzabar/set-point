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
	CourtID   string `json:"court_id"`
	Date      string `json:"date"`
	StartTime string `json:"start_time"`
}

type confirmRequest struct {
	CourtID      string `json:"court_id"`
	Date         string `json:"date"`
	StartTime    string `json:"start_time"`
	EndTime      string `json:"end_time"`
	PaymentToken string `json:"payment_token"`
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

	err := h.svc.LockSlot(r.Context(), claims.Subject, req.CourtID, req.Date, req.StartTime)
	if err != nil {
		if errors.Is(err, service.ErrSlotAlreadyLocked) {
			writeError(w, http.StatusConflict, "slot is already locked by another user")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to lock slot")
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{"status": "locked"})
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

// POST /api/v1/bookings/confirm
func (h *BookingHandler) Confirm(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "not authenticated")
		return
	}

	var req confirmRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if req.CourtID == "" || req.Date == "" || req.StartTime == "" || req.EndTime == "" {
		writeError(w, http.StatusBadRequest, "court_id, date, start_time, and end_time are required")
		return
	}

	bookingID, err := h.svc.ConfirmBooking(r.Context(), claims.Subject, req.CourtID, req.Date, req.StartTime, req.EndTime)
	if err != nil {
		if errors.Is(err, service.ErrLockNotOwned) {
			writeError(w, http.StatusBadRequest, "lock expired or not owned by you")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to confirm booking")
		return
	}

	writeJSON(w, http.StatusCreated, map[string]string{"booking_id": bookingID})
}
