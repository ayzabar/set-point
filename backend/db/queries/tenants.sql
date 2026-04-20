-- name: ListTenants :many
SELECT * FROM tenants
ORDER BY name;

-- name: GetTenantByID :one
SELECT * FROM tenants
WHERE id = $1;

-- name: GetTenantsByCity :many
SELECT * FROM tenants
WHERE city = $1
ORDER BY rating DESC;

-- name: UpdateTenantImageURL :exec
UPDATE tenants
SET image_url = $2, updated_at = now()
WHERE id = $1;

-- name: RecalcTenantRating :exec
UPDATE tenants
SET rating = (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE tenant_id = $1),
    updated_at = now()
WHERE id = $1;
