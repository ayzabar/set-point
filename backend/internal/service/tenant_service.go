package service

import (
	"context"

	"github.com/SetPointSaaS/backend/internal/repository"
	"github.com/jackc/pgx/v5/pgtype"
)

type TenantService struct {
	queries *repository.Queries
}

func NewTenantService(q *repository.Queries) *TenantService {
	return &TenantService{queries: q}
}

func (s *TenantService) List(ctx context.Context, city string) ([]repository.Tenant, error) {
	if city != "" {
		return s.queries.GetTenantsByCity(ctx, city)
	}
	return s.queries.ListTenants(ctx)
}

func (s *TenantService) GetByID(ctx context.Context, id pgtype.UUID) (repository.Tenant, error) {
	return s.queries.GetTenantByID(ctx, id)
}

func (s *TenantService) UpdateImageURL(ctx context.Context, tenantID pgtype.UUID, imageURL string) error {
	return s.queries.UpdateTenantImageURL(ctx, repository.UpdateTenantImageURLParams{
		ID:       tenantID,
		ImageUrl: imageURL,
	})
}
