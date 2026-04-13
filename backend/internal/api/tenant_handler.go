package api

import (
	"errors"
	"net/http"

	"github.com/SetPointSaaS/backend/internal/repository"
	"github.com/SetPointSaaS/backend/internal/service"
	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"
)

type tenantResponse struct {
	ID       string  `json:"id"`
	Name     string  `json:"name"`
	Address  string  `json:"address"`
	City     string  `json:"city"`
	Rating   float64 `json:"rating"`
	ImageURL string  `json:"imageUrl"`
}

func toTenantResponse(t repository.Tenant) tenantResponse {
	return tenantResponse{
		ID:       uuidToString(t.ID),
		Name:     t.Name,
		Address:  t.Address,
		City:     t.City,
		Rating:   numericToFloat(t.Rating),
		ImageURL: t.ImageUrl,
	}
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
	uuid, err := parseUUID(idParam)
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
