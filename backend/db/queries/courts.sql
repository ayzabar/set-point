-- name: ListCourtsByTenant :many
SELECT * FROM courts
WHERE tenant_id = $1
ORDER BY name;

-- name: GetCourtByID :one
SELECT * FROM courts
WHERE id = $1;
