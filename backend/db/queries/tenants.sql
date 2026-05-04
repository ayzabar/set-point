-- name: ListTenants :many
SELECT
    t.id, t.name, t.address, t.city, t.rating, t.image_url,
    t.description, t.phone,
    t.created_at, t.updated_at, t.latitude, t.longitude,
    t.opening_hour, t.closing_hour,
    COALESCE(MIN(c.base_hourly_price), 0)::NUMERIC AS min_hourly_price,
    COALESCE((MODE() WITHIN GROUP (ORDER BY c.surface_type))::TEXT, '') AS primary_surface_type
FROM tenants t
LEFT JOIN courts c ON c.tenant_id = t.id
GROUP BY t.id
ORDER BY t.name
LIMIT $1 OFFSET $2;

-- name: CountTenants :one
SELECT COUNT(*)::BIGINT FROM tenants;

-- name: GetTenantByID :one
SELECT
    t.id, t.name, t.address, t.city, t.rating, t.image_url,
    t.description, t.phone,
    t.created_at, t.updated_at, t.latitude, t.longitude,
    t.opening_hour, t.closing_hour,
    COALESCE(MIN(c.base_hourly_price), 0)::NUMERIC AS min_hourly_price,
    COALESCE((MODE() WITHIN GROUP (ORDER BY c.surface_type))::TEXT, '') AS primary_surface_type
FROM tenants t
LEFT JOIN courts c ON c.tenant_id = t.id
WHERE t.id = $1
GROUP BY t.id;

-- name: GetTenantsByCity :many
SELECT
    t.id, t.name, t.address, t.city, t.rating, t.image_url,
    t.description, t.phone,
    t.created_at, t.updated_at, t.latitude, t.longitude,
    t.opening_hour, t.closing_hour,
    COALESCE(MIN(c.base_hourly_price), 0)::NUMERIC AS min_hourly_price,
    COALESCE((MODE() WITHIN GROUP (ORDER BY c.surface_type))::TEXT, '') AS primary_surface_type
FROM tenants t
LEFT JOIN courts c ON c.tenant_id = t.id
WHERE t.city = $1
GROUP BY t.id
ORDER BY t.rating DESC
LIMIT $2 OFFSET $3;

-- name: CountTenantsByCity :one
SELECT COUNT(*)::BIGINT FROM tenants WHERE city = $1;

-- name: GetPlatformStats :one
SELECT
    COUNT(*)::BIGINT                    AS total_clubs,
    COUNT(DISTINCT city)::BIGINT        AS total_cities,
    COALESCE(AVG(rating), 0)::NUMERIC   AS avg_rating
FROM tenants;

-- name: GetTenantHoursByCourt :one
SELECT t.id AS tenant_id, t.opening_hour, t.closing_hour
FROM tenants t
JOIN courts c ON c.tenant_id = t.id
WHERE c.id = $1;

-- name: UpdateTenantImageURL :exec
UPDATE tenants
SET image_url = $2, updated_at = now()
WHERE id = $1;

-- name: UpdateTenantProfile :exec
UPDATE tenants
SET description = $2,
    phone       = $3,
    updated_at  = now()
WHERE id = $1;

-- name: RecalcTenantRating :exec
UPDATE tenants
SET rating = (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE tenant_id = $1),
    updated_at = now()
WHERE id = $1;
