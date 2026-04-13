package service

import (
	"context"

	"github.com/SetPointSaaS/backend/internal/repository"
	"github.com/jackc/pgx/v5/pgtype"
)

type CourtService struct {
	queries *repository.Queries
}

func NewCourtService(q *repository.Queries) *CourtService {
	return &CourtService{queries: q}
}

func (s *CourtService) ListByTenant(ctx context.Context, tenantID pgtype.UUID) ([]repository.Court, error) {
	return s.queries.ListCourtsByTenant(ctx, tenantID)
}
