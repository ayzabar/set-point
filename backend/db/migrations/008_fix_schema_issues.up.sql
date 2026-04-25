-- D-02: Add CANCELLED to booking_status enum.
ALTER TYPE booking_status ADD VALUE IF NOT EXISTS 'CANCELLED';

-- D-01: Re-create the composite unique index on (court_id, start_time)
-- so it is named consistently and only applies to active bookings.
-- (Migration 002 introduced this index; recreated here for explicitness.)
DROP INDEX IF EXISTS idx_bookings_unique_active;
CREATE UNIQUE INDEX idx_bookings_unique_active
ON bookings (court_id, start_time)
WHERE status <> 'AVAILABLE';

-- D-04: Tenant description and phone columns.
ALTER TABLE tenants
    ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS phone VARCHAR(50) NOT NULL DEFAULT '';

-- D-05: Generic updated_at trigger function and triggers on every table
-- that has an updated_at column.
CREATE OR REPLACE FUNCTION update_modified_column() RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_tenants_updated_at ON tenants;
CREATE TRIGGER set_tenants_updated_at
    BEFORE UPDATE ON tenants
    FOR EACH ROW EXECUTE FUNCTION update_modified_column();

DROP TRIGGER IF EXISTS set_users_updated_at ON users;
CREATE TRIGGER set_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_modified_column();

DROP TRIGGER IF EXISTS set_courts_updated_at ON courts;
CREATE TRIGGER set_courts_updated_at
    BEFORE UPDATE ON courts
    FOR EACH ROW EXECUTE FUNCTION update_modified_column();

DROP TRIGGER IF EXISTS set_bookings_updated_at ON bookings;
CREATE TRIGGER set_bookings_updated_at
    BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_modified_column();

-- D-06: Reviews must have non-empty comments. Backfill existing rows
-- before adding the constraint, then drop the empty-string default so
-- callers must supply a value.
UPDATE reviews
   SET comment = 'No comment provided.'
 WHERE length(trim(comment)) = 0;

ALTER TABLE reviews ALTER COLUMN comment DROP DEFAULT;

ALTER TABLE reviews
    ADD CONSTRAINT reviews_comment_nonempty
    CHECK (length(trim(comment)) > 0);
