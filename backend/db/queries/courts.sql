-- name: ListCourtsByTenant :many
SELECT * FROM courts
WHERE tenant_id = $1
ORDER BY name;
