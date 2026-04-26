package api

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/SetPointSaaS/backend/internal/middleware"
	"github.com/SetPointSaaS/backend/internal/service"
	"github.com/go-chi/chi/v5"
)

type DashboardHandler struct {
	svc *service.DashboardService
}

func NewDashboardHandler(svc *service.DashboardService) *DashboardHandler {
	return &DashboardHandler{svc: svc}
}

// GET /api/v1/tenant/stats?from=YYYY-MM-DD&to=YYYY-MM-DD
// Both `from` and `to` are optional. If omitted, defaults to current month.
func (h *DashboardHandler) Stats(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	if claims == nil || claims.TenantID == "" {
		writeError(w, http.StatusForbidden, "tenant context required")
		return
	}

	from := r.URL.Query().Get("from")
	to := r.URL.Query().Get("to")

	stats, err := h.svc.GetStats(r.Context(), claims.TenantID, from, to)
	if err != nil {
		// Date-range parse errors are user input → 400.
		if from != "" || to != "" {
			writeError(w, http.StatusBadRequest, err.Error())
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to fetch stats")
		return
	}

	writeJSON(w, http.StatusOK, stats)
}

// GET /api/v1/tenant/bookings?status=CONFIRMED&page=1&limit=50
func (h *DashboardHandler) Bookings(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	if claims == nil || claims.TenantID == "" {
		writeError(w, http.StatusForbidden, "tenant context required")
		return
	}

	status := r.URL.Query().Get("status")
	page, limit := readPageParams(r)

	result, err := h.svc.GetBookings(r.Context(), claims.TenantID, status, page, limit)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to fetch bookings")
		return
	}

	writeJSON(w, http.StatusOK, result)
}

type blockRequest struct {
	Date      string `json:"date"`
	StartTime string `json:"start_time"`
	EndTime   string `json:"end_time"`
}

// POST /api/v1/tenant/courts/{courtID}/block
func (h *DashboardHandler) BlockCourt(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	if claims == nil || claims.TenantID == "" {
		writeError(w, http.StatusForbidden, "tenant context required")
		return
	}

	courtID := chi.URLParam(r, "courtID")

	var req blockRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if req.Date == "" || req.StartTime == "" || req.EndTime == "" {
		writeError(w, http.StatusBadRequest, "date, start_time, and end_time are required")
		return
	}

	blockID, err := h.svc.BlockCourt(r.Context(), claims.TenantID, claims.Subject, courtID, req.Date, req.StartTime, req.EndTime)
	if err != nil {
		if errors.Is(err, service.ErrCourtNotOwned) {
			writeError(w, http.StatusForbidden, "court does not belong to your tenant")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to block court")
		return
	}

	writeJSON(w, http.StatusCreated, map[string]string{"block_id": blockID})
}
