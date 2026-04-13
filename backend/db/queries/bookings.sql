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
INSERT INTO bookings (court_id, user_id, start_time, end_time, price, status)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING *;
