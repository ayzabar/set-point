package service

import (
	"context"
	"errors"
	"fmt"
	"math"
	"math/big"

	"github.com/SetPointSaaS/backend/internal/repository"
	"github.com/SetPointSaaS/backend/internal/util"
	"github.com/jackc/pgx/v5/pgtype"
)

var ErrCourtNotFound = errors.New("court not found")

type CourtService struct {
	queries *repository.Queries
}

func NewCourtService(q *repository.Queries) *CourtService {
	return &CourtService{queries: q}
}

func (s *CourtService) ListByTenant(ctx context.Context, tenantID pgtype.UUID) ([]repository.Court, error) {
	return s.queries.ListCourtsByTenant(ctx, tenantID)
}

func (s *CourtService) ListByTenantID(ctx context.Context, tenantIDStr string) ([]repository.Court, error) {
	tid, err := util.ParseUUID(tenantIDStr)
	if err != nil {
		return nil, fmt.Errorf("invalid tenant ID: %w", err)
	}
	return s.queries.ListCourtsByTenant(ctx, tid)
}

func (s *CourtService) Create(ctx context.Context, tenantIDStr, name string, surfaceType repository.SurfaceType, isIndoor bool, price float64) (repository.Court, error) {
	tid, err := util.ParseUUID(tenantIDStr)
	if err != nil {
		return repository.Court{}, fmt.Errorf("invalid tenant ID: %w", err)
	}

	priceInt := new(big.Int).SetInt64(int64(math.Round(price * 100)))

	return s.queries.CreateCourt(ctx, repository.CreateCourtParams{
		TenantID:    tid,
		Name:        name,
		SurfaceType: surfaceType,
		IsIndoor:    isIndoor,
		BaseHourlyPrice: pgtype.Numeric{
			Int:   priceInt,
			Exp:   -2,
			Valid: true,
		},
	})
}

func (s *CourtService) Update(ctx context.Context, tenantIDStr, courtIDStr, name string, surfaceType repository.SurfaceType, isIndoor bool, price float64) (repository.Court, error) {
	tid, err := util.ParseUUID(tenantIDStr)
	if err != nil {
		return repository.Court{}, fmt.Errorf("invalid tenant ID: %w", err)
	}
	cid, err := util.ParseUUID(courtIDStr)
	if err != nil {
		return repository.Court{}, fmt.Errorf("invalid court ID: %w", err)
	}

	priceInt := new(big.Int).SetInt64(int64(math.Round(price * 100)))

	return s.queries.UpdateCourt(ctx, repository.UpdateCourtParams{
		ID:          cid,
		TenantID:    tid,
		Name:        name,
		SurfaceType: surfaceType,
		IsIndoor:    isIndoor,
		BaseHourlyPrice: pgtype.Numeric{
			Int:   priceInt,
			Exp:   -2,
			Valid: true,
		},
	})
}

func (s *CourtService) Delete(ctx context.Context, tenantIDStr, courtIDStr string) error {
	tid, err := util.ParseUUID(tenantIDStr)
	if err != nil {
		return fmt.Errorf("invalid tenant ID: %w", err)
	}
	cid, err := util.ParseUUID(courtIDStr)
	if err != nil {
		return fmt.Errorf("invalid court ID: %w", err)
	}

	n, err := s.queries.DeleteCourt(ctx, repository.DeleteCourtParams{
		ID:       cid,
		TenantID: tid,
	})
	if err != nil {
		return fmt.Errorf("delete court: %w", err)
	}
	if n == 0 {
		return ErrCourtNotFound
	}
	return nil
}
