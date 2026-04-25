-- D-06 rollback
ALTER TABLE reviews DROP CONSTRAINT IF EXISTS reviews_comment_nonempty;
ALTER TABLE reviews ALTER COLUMN comment SET DEFAULT '';

-- D-05 rollback
DROP TRIGGER IF EXISTS set_bookings_updated_at ON bookings;
DROP TRIGGER IF EXISTS set_courts_updated_at ON courts;
DROP TRIGGER IF EXISTS set_users_updated_at ON users;
DROP TRIGGER IF EXISTS set_tenants_updated_at ON tenants;
DROP FUNCTION IF EXISTS update_modified_column();

-- D-04 rollback
ALTER TABLE tenants
    DROP COLUMN IF EXISTS phone,
    DROP COLUMN IF EXISTS description;

-- D-01 rollback (revert to the migration-002 form).
DROP INDEX IF EXISTS idx_bookings_unique_active;
CREATE UNIQUE INDEX idx_bookings_unique_active
ON bookings (court_id, start_time)
WHERE status != 'AVAILABLE';

-- D-02 rollback intentionally omitted: PostgreSQL does not support
-- removing values from an enum type without recreating it, which is
-- destructive. Leaving 'CANCELLED' in place is safe.
