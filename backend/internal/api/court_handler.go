package api

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/SetPointSaaS/backend/internal/middleware"
	"github.com/SetPointSaaS/backend/internal/repository"
	"github.com/SetPointSaaS/backend/internal/service"
	"github.com/SetPointSaaS/backend/internal/util"
	"github.com/go-chi/chi/v5"
)

type courtResponse struct {
	ID              string  `json:"id"`
	TenantID        string  `json:"tenantId"`
	Name            string  `json:"name"`
	SurfaceType     string  `json:"surfaceType"`
	IsIndoor        bool    `json:"isIndoor"`
	BaseHourlyPrice float64 `json:"baseHourlyPrice"`
}

func toCourtResponse(c repository.Court) courtResponse {
	return courtResponse{
		ID:              util.UUIDToString(c.ID),
		Name:            c.Name,
		TenantID:        util.UUIDToString(c.TenantID),
		SurfaceType:     string(c.SurfaceType),
		IsIndoor:        c.IsIndoor,
		BaseHourlyPrice: util.NumericToFloat(c.BaseHourlyPrice),
	}
}

type CourtHandler struct {
	svc *service.CourtService
}

func NewCourtHandler(svc *service.CourtService) *CourtHandler {
	return &CourtHandler{svc: svc}
}

// GET /api/v1/tenants/{tenantID}/courts
func (h *CourtHandler) ListByTenant(w http.ResponseWriter, r *http.Request) {
	idParam := chi.URLParam(r, "tenantID")
	uuid, err := util.ParseUUID(idParam)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid tenant ID")
		return
	}

	courts, err := h.svc.ListByTenant(r.Context(), uuid)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to fetch courts")
		return
	}

	resp := make([]courtResponse, 0, len(courts))
	for _, c := range courts {
		resp = append(resp, toCourtResponse(c))
	}
	writeJSON(w, http.StatusOK, resp)
}

// GET /api/v1/tenant/courts (tenant dashboard — own courts)
func (h *CourtHandler) ListOwn(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	if claims == nil || claims.TenantID == "" {
		writeError(w, http.StatusForbidden, "tenant context required")
		return
	}

	courts, err := h.svc.ListByTenantID(r.Context(), claims.TenantID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to fetch courts")
		return
	}

	resp := make([]courtResponse, 0, len(courts))
	for _, c := range courts {
		resp = append(resp, toCourtResponse(c))
	}
	writeJSON(w, http.StatusOK, resp)
}

type courtRequest struct {
	Name            string  `json:"name"`
	SurfaceType     string  `json:"surfaceType"`
	IsIndoor        bool    `json:"isIndoor"`
	BaseHourlyPrice float64 `json:"baseHourlyPrice"`
}

// POST /api/v1/tenant/courts
func (h *CourtHandler) Create(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	if claims == nil || claims.TenantID == "" {
		writeError(w, http.StatusForbidden, "tenant context required")
		return
	}

	var req courtRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if req.Name == "" {
		writeError(w, http.StatusBadRequest, "name is required")
		return
	}

	court, err := h.svc.Create(r.Context(), claims.TenantID, req.Name, repository.SurfaceType(req.SurfaceType), req.IsIndoor, req.BaseHourlyPrice)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to create court")
		return
	}

	writeJSON(w, http.StatusCreated, toCourtResponse(court))
}

// PUT /api/v1/tenant/courts/{courtID}
func (h *CourtHandler) Update(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	if claims == nil || claims.TenantID == "" {
		writeError(w, http.StatusForbidden, "tenant context required")
		return
	}

	courtID := chi.URLParam(r, "courtID")

	var req courtRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if req.Name == "" {
		writeError(w, http.StatusBadRequest, "name is required")
		return
	}

	court, err := h.svc.Update(r.Context(), claims.TenantID, courtID, req.Name, repository.SurfaceType(req.SurfaceType), req.IsIndoor, req.BaseHourlyPrice)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to update court")
		return
	}

	writeJSON(w, http.StatusOK, toCourtResponse(court))
}

// DELETE /api/v1/tenant/courts/{courtID}
func (h *CourtHandler) Delete(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	if claims == nil || claims.TenantID == "" {
		writeError(w, http.StatusForbidden, "tenant context required")
		return
	}

	courtID := chi.URLParam(r, "courtID")

	if err := h.svc.Delete(r.Context(), claims.TenantID, courtID); err != nil {
		if errors.Is(err, service.ErrCourtNotFound) {
			writeError(w, http.StatusNotFound, "court not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to delete court")
		return
	}

	w.WriteHeader(http.StatusNoContent)
}
