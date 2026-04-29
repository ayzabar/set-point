package api

import (
	"errors"
	"net/http"
	"strconv"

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
	Description    string   `json:"description,omitempty"`
	Phone          string   `json:"phone,omitempty"`
	Latitude       *float64 `json:"latitude,omitempty"`
	Longitude      *float64 `json:"longitude,omitempty"`
	SurfaceType    string   `json:"surfaceType,omitempty"`
	MinHourlyPrice *float64 `json:"minHourlyPrice,omitempty"`
	OpeningHour    int      `json:"openingHour"`
	ClosingHour    int      `json:"closingHour"`
}

func toTenantResponse(t service.TenantView) tenantResponse {
	resp := tenantResponse{
		ID:          t.ID,
		Name:        t.Name,
		Address:     t.Address,
		City:        t.City,
		Rating:      t.Rating,
		ImageURL:    t.ImageURL,
		Description: t.Description,
		Phone:       t.Phone,
		Latitude:    t.Latitude,
		Longitude:   t.Longitude,
		SurfaceType: t.PrimarySurfaceType,
		OpeningHour: t.OpeningHour,
		ClosingHour: t.ClosingHour,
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

// GET /api/v1/tenants?city=Ankara&page=1&limit=50
func (h *TenantHandler) List(w http.ResponseWriter, r *http.Request) {
	city := r.URL.Query().Get("city")
	page, limit := readPageParams(r)

	result, err := h.svc.List(r.Context(), city, page, limit)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to fetch tenants")
		return
	}

	items := make([]tenantResponse, 0, len(result.Items))
	for _, t := range result.Items {
		items = append(items, toTenantResponse(t))
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"items": items,
		"meta":  result.Meta,
	})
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

// readPageParams parses ?page= and ?limit= query strings, returning zeros
// when missing. The service layer handles defaults & clamping.
func readPageParams(r *http.Request) (int, int) {
	page, _ := strconv.Atoi(r.URL.Query().Get("page"))
	limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
	return page, limit
}
