package service

import (
	"context"

	"github.com/SetPointSaaS/backend/internal/repository"
	"github.com/SetPointSaaS/backend/internal/util"
	"github.com/jackc/pgx/v5/pgtype"
)

type TenantView struct {
	ID                 string
	Name               string
	Address            string
	City               string
	Rating             float64
	ImageURL           string
	Description        string
	Phone              string
	Latitude           *float64
	Longitude          *float64
	OpeningHour        int
	ClosingHour        int
	MinHourlyPrice     float64
	PrimarySurfaceType string
}

// PageMeta is the common envelope returned by paginated list endpoints.
type PageMeta struct {
	Page    int   `json:"page"`
	Limit   int   `json:"limit"`
	Total   int64 `json:"total"`
	HasNext bool  `json:"hasNext"`
}

type TenantList struct {
	Items []TenantView `json:"items"`
	Meta  PageMeta     `json:"meta"`
}

type TenantService struct {
	queries *repository.Queries
}

func NewTenantService(q *repository.Queries) *TenantService {
	return &TenantService{queries: q}
}

func (s *TenantService) List(ctx context.Context, city string, page, limit int) (TenantList, error) {
	page, limit = normalizePage(page, limit)
	offset := int32((page - 1) * limit)

	if city != "" {
		rows, err := s.queries.GetTenantsByCity(ctx, repository.GetTenantsByCityParams{
			City:   city,
			Limit:  int32(limit),
			Offset: offset,
		})
		if err != nil {
			return TenantList{}, err
		}
		total, err := s.queries.CountTenantsByCity(ctx, city)
		if err != nil {
			return TenantList{}, err
		}
		out := make([]TenantView, 0, len(rows))
		for _, r := range rows {
			out = append(out, TenantView{
				ID:                 util.UUIDToString(r.ID),
				Name:               r.Name,
				Address:            r.Address,
				City:               r.City,
				Rating:             util.NumericToFloat(r.Rating),
				ImageURL:           r.ImageUrl,
				Description:        r.Description,
				Phone:              r.Phone,
				Latitude:           float8Ptr(r.Latitude),
				Longitude:          float8Ptr(r.Longitude),
				OpeningHour:        int(r.OpeningHour),
				ClosingHour:        int(r.ClosingHour),
				MinHourlyPrice:     util.NumericToFloat(r.MinHourlyPrice),
				PrimarySurfaceType: util.AsString(r.PrimarySurfaceType),
			})
		}
		return TenantList{
			Items: out,
			Meta:  buildPageMeta(page, limit, total),
		}, nil
	}

	rows, err := s.queries.ListTenants(ctx, repository.ListTenantsParams{
		Limit:  int32(limit),
		Offset: offset,
	})
	if err != nil {
		return TenantList{}, err
	}
	total, err := s.queries.CountTenants(ctx)
	if err != nil {
		return TenantList{}, err
	}
	out := make([]TenantView, 0, len(rows))
	for _, r := range rows {
		out = append(out, TenantView{
			ID:                 util.UUIDToString(r.ID),
			Name:               r.Name,
			Address:            r.Address,
			City:               r.City,
			Rating:             util.NumericToFloat(r.Rating),
			ImageURL:           r.ImageUrl,
			Latitude:           float8Ptr(r.Latitude),
			Longitude:          float8Ptr(r.Longitude),
			OpeningHour:        int(r.OpeningHour),
			ClosingHour:        int(r.ClosingHour),
			MinHourlyPrice:     util.NumericToFloat(r.MinHourlyPrice),
			PrimarySurfaceType: util.AsString(r.PrimarySurfaceType),
		})
	}
	return TenantList{
		Items: out,
		Meta:  buildPageMeta(page, limit, total),
	}, nil
}

func (s *TenantService) GetByID(ctx context.Context, id pgtype.UUID) (TenantView, error) {
	r, err := s.queries.GetTenantByID(ctx, id)
	if err != nil {
		return TenantView{}, err
	}
	return TenantView{
		ID:                 util.UUIDToString(r.ID),
		Name:               r.Name,
		Address:            r.Address,
		City:               r.City,
		Rating:             util.NumericToFloat(r.Rating),
		ImageURL:           r.ImageUrl,
		Description:        r.Description,
		Phone:              r.Phone,
		Latitude:           float8Ptr(r.Latitude),
		Longitude:          float8Ptr(r.Longitude),
		OpeningHour:        int(r.OpeningHour),
		ClosingHour:        int(r.ClosingHour),
		MinHourlyPrice:     util.NumericToFloat(r.MinHourlyPrice),
		PrimarySurfaceType: util.AsString(r.PrimarySurfaceType),
	}, nil
}

func (s *TenantService) UpdateImageURL(ctx context.Context, tenantID pgtype.UUID, imageURL string) error {
	return s.queries.UpdateTenantImageURL(ctx, repository.UpdateTenantImageURLParams{
		ID:       tenantID,
		ImageUrl: imageURL,
	})
}

// UpdateProfile persists the tenant-supplied marketing fields. Caller is
// expected to have already trimmed and validated the inputs at the handler
// edge — this method just stores them.
func (s *TenantService) UpdateProfile(ctx context.Context, tenantID pgtype.UUID, description, phone string) error {
	return s.queries.UpdateTenantProfile(ctx, repository.UpdateTenantProfileParams{
		ID:          tenantID,
		Description: description,
		Phone:       phone,
	})
}

// PlatformStats is the aggregated view of the tenant table used by the
// landing page to advertise platform scale.
type PlatformStats struct {
	TotalClubs  int64   `json:"total_clubs"`
	TotalCities int64   `json:"total_cities"`
	AvgRating   float64 `json:"avg_rating"`
}

// GetPlatformStats returns the aggregated stats in a single round-trip.
// Replaces the previous landing-page approach of fetching the entire tenant
// list to count rows client-side.
func (s *TenantService) GetPlatformStats(ctx context.Context) (PlatformStats, error) {
	row, err := s.queries.GetPlatformStats(ctx)
	if err != nil {
		return PlatformStats{}, err
	}
	return PlatformStats{
		TotalClubs:  row.TotalClubs,
		TotalCities: row.TotalCities,
		AvgRating:   util.NumericToFloat(row.AvgRating),
	}, nil
}

const (
	defaultPage     = 1
	defaultPageSize = 50
	maxPageSize     = 200
)

func normalizePage(page, limit int) (int, int) {
	if page < 1 {
		page = defaultPage
	}
	if limit <= 0 {
		limit = defaultPageSize
	}
	if limit > maxPageSize {
		limit = maxPageSize
	}
	return page, limit
}

func buildPageMeta(page, limit int, total int64) PageMeta {
	return PageMeta{
		Page:    page,
		Limit:   limit,
		Total:   total,
		HasNext: int64(page*limit) < total,
	}
}

func float8Ptr(f pgtype.Float8) *float64 {
	if !f.Valid {
		return nil
	}
	v := f.Float64
	return &v
}
