-- name: GetBookingsForCourt :many
SELECT * FROM bookings
WHERE court_id = $1
  AND start_time >= $2
  AND end_time <= $3
ORDER BY start_time;

-- name: GetConfirmedBookingsForCourtDate :many
SELECT * FROM bookings
WHERE court_id = $1
  AND start_time >= $2
  AND start_time < $3
  AND status IN ('CONFIRMED', 'MAINTENANCE')
ORDER BY start_time;

-- name: CreateBooking :one
INSERT INTO bookings (court_id, user_id, start_time, end_time, price, status, stripe_payment_intent_id)
VALUES ($1, $2, $3, $4, $5, $6, $7)
RETURNING *;

-- name: GetUserBookings :many
SELECT
    b.id AS booking_id,
    b.start_time,
    b.end_time,
    b.price,
    b.status,
    c.name AS court_name,
    t.name AS tenant_name,
    t.id AS tenant_id,
    EXISTS(SELECT 1 FROM reviews r WHERE r.booking_id = b.id) AS has_reviewed
FROM bookings b
JOIN courts c ON c.id = b.court_id
JOIN tenants t ON t.id = c.tenant_id
WHERE b.user_id = $1
  AND b.status = 'CONFIRMED'
ORDER BY b.start_time DESC
LIMIT 50;

-- name: CancelBooking :one
UPDATE bookings
SET status = 'CANCELLED'
WHERE id = $1
  AND status = 'CONFIRMED'
RETURNING *;
