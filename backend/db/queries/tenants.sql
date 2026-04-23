-- name: ListTenants :many
SELECT
    t.id, t.name, t.address, t.city, t.rating, t.image_url,
    t.created_at, t.updated_at, t.latitude, t.longitude,
    COALESCE(MIN(c.base_hourly_price), 0)::NUMERIC AS min_hourly_price,
    COALESCE((MODE() WITHIN GROUP (ORDER BY c.surface_type))::TEXT, '') AS primary_surface_type
FROM tenants t
LEFT JOIN courts c ON c.tenant_id = t.id
GROUP BY t.id
ORDER BY t.name;

-- name: GetTenantByID :one
SELECT
    t.id, t.name, t.address, t.city, t.rating, t.image_url,
    t.created_at, t.updated_at, t.latitude, t.longitude,
    COALESCE(MIN(c.base_hourly_price), 0)::NUMERIC AS min_hourly_price,
    COALESCE((MODE() WITHIN GROUP (ORDER BY c.surface_type))::TEXT, '') AS primary_surface_type
FROM tenants t
LEFT JOIN courts c ON c.tenant_id = t.id
WHERE t.id = $1
GROUP BY t.id;

-- name: GetTenantsByCity :many
SELECT
    t.id, t.name, t.address, t.city, t.rating, t.image_url,
    t.created_at, t.updated_at, t.latitude, t.longitude,
    COALESCE(MIN(c.base_hourly_price), 0)::NUMERIC AS min_hourly_price,
    COALESCE((MODE() WITHIN GROUP (ORDER BY c.surface_type))::TEXT, '') AS primary_surface_type
FROM tenants t
LEFT JOIN courts c ON c.tenant_id = t.id
WHERE t.city = $1
GROUP BY t.id
ORDER BY t.rating DESC;

-- name: UpdateTenantImageURL :exec
UPDATE tenants
SET image_url = $2, updated_at = now()
WHERE id = $1;

-- name: RecalcTenantRating :exec
UPDATE tenants
SET rating = (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE tenant_id = $1),
    updated_at = now()
WHERE id = $1;
