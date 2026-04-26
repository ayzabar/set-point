-- name: GetMonthlyRevenue :one
SELECT
    COALESCE(SUM(b.price), 0)::NUMERIC AS total_revenue,
    COUNT(b.id)::BIGINT AS total_bookings
FROM bookings b
JOIN courts c ON c.id = b.court_id
WHERE c.tenant_id = $1
  AND b.status = 'CONFIRMED'
  AND b.start_time >= $2
  AND b.start_time < $3;

-- name: GetTenantBookings :many
SELECT
    b.id AS booking_id,
    b.start_time,
    b.end_time,
    b.price,
    b.status,
    c.name AS court_name,
    u.name AS user_name
FROM bookings b
JOIN courts c ON c.id = b.court_id
JOIN users u ON u.id = b.user_id
WHERE c.tenant_id = $1
ORDER BY b.start_time DESC
LIMIT $2 OFFSET $3;

-- name: CountTenantBookings :one
SELECT COUNT(*)::BIGINT
FROM bookings b
JOIN courts c ON c.id = b.court_id
WHERE c.tenant_id = $1;

-- name: GetTenantBookingsByStatus :many
SELECT
    b.id AS booking_id,
    b.start_time,
    b.end_time,
    b.price,
    b.status,
    c.name AS court_name,
    u.name AS user_name
FROM bookings b
JOIN courts c ON c.id = b.court_id
JOIN users u ON u.id = b.user_id
WHERE c.tenant_id = $1
  AND b.status = $2
ORDER BY b.start_time DESC
LIMIT $3 OFFSET $4;

-- name: CountTenantBookingsByStatus :one
SELECT COUNT(*)::BIGINT
FROM bookings b
JOIN courts c ON c.id = b.court_id
WHERE c.tenant_id = $1
  AND b.status = $2;

-- name: VerifyCourtOwnership :one
SELECT id FROM courts
WHERE id = $1 AND tenant_id = $2;

-- name: CreateMaintenanceBlock :one
INSERT INTO bookings (court_id, user_id, start_time, end_time, price, status)
VALUES ($1, $2, $3, $4, 0, 'MAINTENANCE')
RETURNING *;
