-- name: ListCourtsByTenant :many
SELECT * FROM courts
WHERE tenant_id = $1
ORDER BY name;

-- name: GetCourtByID :one
SELECT * FROM courts
WHERE id = $1;

-- name: CreateCourt :one
INSERT INTO courts (tenant_id, name, surface_type, is_indoor, base_hourly_price)
VALUES ($1, $2, $3, $4, $5)
RETURNING *;

-- name: UpdateCourt :one
UPDATE courts
SET name = $3, surface_type = $4, is_indoor = $5, base_hourly_price = $6, updated_at = now()
WHERE id = $1 AND tenant_id = $2
RETURNING *;

-- name: DeleteCourt :execrows
DELETE FROM courts
WHERE id = $1 AND tenant_id = $2;
