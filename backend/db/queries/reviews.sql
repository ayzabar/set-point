-- name: ListReviewsByTenant :many
SELECT
    r.id,
    r.rating,
    r.comment,
    r.created_at,
    u.name AS user_name,
    u.avatar_url AS user_avatar
FROM reviews r
JOIN users u ON u.id = r.user_id
WHERE r.tenant_id = $1
ORDER BY r.created_at DESC;

-- name: CreateReview :one
INSERT INTO reviews (booking_id, user_id, tenant_id, rating, comment)
VALUES ($1, $2, $3, $4, $5)
RETURNING *;

-- name: HasUserReviewedBooking :one
SELECT EXISTS(
    SELECT 1 FROM reviews WHERE booking_id = $1
) AS reviewed;

-- name: GetBookingByID :one
SELECT * FROM bookings WHERE id = $1;

-- name: GetReviewByID :one
SELECT * FROM reviews WHERE id = $1;

-- name: UpdateReview :one
UPDATE reviews
SET rating  = $2,
    comment = $3
WHERE id = $1
RETURNING *;

-- name: DeleteReview :exec
DELETE FROM reviews WHERE id = $1;
