package api

import (
	"net/http"

	"github.com/SetPointSaaS/backend/internal/repository"
	"github.com/SetPointSaaS/backend/internal/service"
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
		ID:              uuidToString(c.ID),
		Name:            c.Name,
		TenantID:        uuidToString(c.TenantID),
		SurfaceType:     string(c.SurfaceType),
		IsIndoor:        c.IsIndoor,
		BaseHourlyPrice: numericToFloat(c.BaseHourlyPrice),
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
	uuid, err := parseUUID(idParam)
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
