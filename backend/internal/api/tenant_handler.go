package api

import (
	"encoding/json"
	"errors"
	"net/http"
	"regexp"
	"strconv"
	"strings"

	"github.com/SetPointSaaS/backend/internal/middleware"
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

// GET /api/v1/platform/stats
// Returns aggregated platform-wide stats for the landing page. Public.
func (h *TenantHandler) PlatformStats(w http.ResponseWriter, r *http.Request) {
	stats, err := h.svc.GetPlatformStats(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "failed to fetch platform stats")
		return
	}
	writeJSON(w, http.StatusOK, stats)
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

// Permissive phone format: digits, spaces, + - ( ). Mirrors the frontend
// regex — strict enough to reject obviously bad input, loose enough not to
// trip up international formats.
var phonePattern = regexp.MustCompile(`^[+0-9 ()\-]+$`)

const (
	maxDescriptionLen = 2000
	maxPhoneLen       = 32
)

type updateTenantProfileRequest struct {
	Description string `json:"description"`
	Phone       string `json:"phone"`
}

// PUT /api/v1/tenant/profile
// Lets a TENANT or ADMIN update their own club's marketing description and
// public contact phone. Tenant scope is taken from the JWT claims, never
// from the request body.
func (h *TenantHandler) UpdateProfile(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	if claims == nil || claims.TenantID == "" {
		writeError(w, http.StatusForbidden, "tenant context required")
		return
	}

	var req updateTenantProfileRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	description := strings.TrimSpace(req.Description)
	phone := strings.TrimSpace(req.Phone)

	if len(description) > maxDescriptionLen {
		writeError(w, http.StatusBadRequest, "description is too long (max 2000 characters)")
		return
	}

	if phone != "" {
		if len(phone) > maxPhoneLen {
			writeError(w, http.StatusBadRequest, "phone is too long")
			return
		}
		if !phonePattern.MatchString(phone) {
			writeError(w, http.StatusBadRequest, "phone may only contain digits, spaces, +, -, ( and )")
			return
		}
	}

	tenantUUID, err := util.ParseUUID(claims.TenantID)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid tenant ID in token")
		return
	}

	if err := h.svc.UpdateProfile(r.Context(), tenantUUID, description, phone); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to update tenant profile")
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{
		"description": description,
		"phone":       phone,
	})
}
