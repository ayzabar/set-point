package api

import (
	"errors"
	"net/http"

	"github.com/SetPointSaaS/backend/internal/service"
	"github.com/SetPointSaaS/backend/internal/util"
	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"
)

type tenantResponse struct {
	ID             string   `json:"id"`
	Name           string   `json:"name"`
	Address        string   `json:"address"`
	City           string   `json:"city"`
	Rating         float64  `json:"rating"`
	ImageURL       string   `json:"imageUrl"`
	Latitude       *float64 `json:"latitude,omitempty"`
	Longitude      *float64 `json:"longitude,omitempty"`
	SurfaceType    string   `json:"surfaceType,omitempty"`
	MinHourlyPrice *float64 `json:"minHourlyPrice,omitempty"`
}

func toTenantResponse(t service.TenantView) tenantResponse {
	resp := tenantResponse{
		ID:          t.ID,
		Name:        t.Name,
		Address:     t.Address,
		City:        t.City,
		Rating:      t.Rating,
		ImageURL:    t.ImageURL,
		Latitude:    t.Latitude,
		Longitude:   t.Longitude,
		SurfaceType: t.PrimarySurfaceType,
	}
	if t.MinHourlyPrice > 0 {
		p := t.MinHourlyPrice
		resp.MinHourlyPrice = &p
	}
	return resp
}

type TenantHandler struct {
	svc *service.TenantService
}

func NewTenantHandler(svc *service.TenantService) *TenantHandler {
	return &TenantHandler{svc: svc}
}

// GET /api/v1/tenants?city=Ankara
func (h *TenantHandler) List(w http.ResponseWriter, r *http.Request) {
	city := r.URL.Query().Get("city")

	tenants, err := h.svc.List(r.Context(), city)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to fetch tenants")
		return
	}

	resp := make([]tenantResponse, 0, len(tenants))
	for _, t := range tenants {
		resp = append(resp, toTenantResponse(t))
	}
	writeJSON(w, http.StatusOK, resp)
}

// GET /api/v1/tenants/{tenantID}
func (h *TenantHandler) GetByID(w http.ResponseWriter, r *http.Request) {
	idParam := chi.URLParam(r, "tenantID")
	uuid, err := util.ParseUUID(idParam)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid tenant ID")
		return
	}

	tenant, err := h.svc.GetByID(r.Context(), uuid)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(w, http.StatusNotFound, "tenant not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "failed to fetch tenant")
		return
	}

	writeJSON(w, http.StatusOK, toTenantResponse(tenant))
}
