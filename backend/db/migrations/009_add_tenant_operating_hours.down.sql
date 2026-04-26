ALTER TABLE tenants DROP CONSTRAINT IF EXISTS tenants_hours_valid;
ALTER TABLE tenants
    DROP COLUMN IF EXISTS opening_hour,
    DROP COLUMN IF EXISTS closing_hour;
