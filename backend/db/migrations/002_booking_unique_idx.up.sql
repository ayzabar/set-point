-- Prevent double-bookings at the Postgres level even if Redis fails.
-- Only applies to non-AVAILABLE statuses (CONFIRMED, MAINTENANCE, PENDING).
CREATE UNIQUE INDEX idx_bookings_unique_active
ON bookings (court_id, start_time)
WHERE status != 'AVAILABLE';
