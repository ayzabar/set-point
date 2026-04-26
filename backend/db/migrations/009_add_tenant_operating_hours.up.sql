-- B-13: Per-tenant operating hours.
-- Defaults match the previously hardcoded constants so existing tenants
-- continue to behave identically until they configure custom hours.
ALTER TABLE tenants
    ADD COLUMN IF NOT EXISTS opening_hour INTEGER NOT NULL DEFAULT 8,
    ADD COLUMN IF NOT EXISTS closing_hour INTEGER NOT NULL DEFAULT 22,
    ADD CONSTRAINT tenants_hours_valid
        CHECK (opening_hour >= 0 AND opening_hour < 24
           AND closing_hour > 0 AND closing_hour <= 24
           AND opening_hour < closing_hour);
