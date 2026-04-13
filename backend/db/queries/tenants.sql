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
