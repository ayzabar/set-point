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
	Latitude           *float64
	Longitude          *float64
	MinHourlyPrice     float64
	PrimarySurfaceType string
}

type TenantService struct {
	queries *repository.Queries
}

func NewTenantService(q *repository.Queries) *TenantService {
	return &TenantService{queries: q}
}

func (s *TenantService) List(ctx context.Context, city string) ([]TenantView, error) {
	if city != "" {
		rows, err := s.queries.GetTenantsByCity(ctx, city)
		if err != nil {
			return nil, err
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
				MinHourlyPrice:     util.NumericToFloat(r.MinHourlyPrice),
				PrimarySurfaceType: util.AsString(r.PrimarySurfaceType),
			})
		}
		return out, nil
	}

	rows, err := s.queries.ListTenants(ctx)
	if err != nil {
		return nil, err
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
			MinHourlyPrice:     util.NumericToFloat(r.MinHourlyPrice),
			PrimarySurfaceType: util.AsString(r.PrimarySurfaceType),
		})
	}
	return out, nil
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
		Latitude:           float8Ptr(r.Latitude),
		Longitude:          float8Ptr(r.Longitude),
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

func float8Ptr(f pgtype.Float8) *float64 {
	if !f.Valid {
		return nil
	}
	v := f.Float64
	return &v
}
