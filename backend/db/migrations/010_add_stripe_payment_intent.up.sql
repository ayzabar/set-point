-- R-37: Persist the Stripe PaymentIntent ID alongside the booking so refunds
-- survive Redis evictions and restarts. Nullable because legacy bookings
-- created before this column existed have no associated PI on file.
ALTER TABLE bookings
    ADD COLUMN IF NOT EXISTS stripe_payment_intent_id VARCHAR(255);

-- Lookups by PI happen in the webhook idempotency path; index keeps that
-- O(log n). Partial index excludes NULLs to stay slim.
CREATE INDEX IF NOT EXISTS idx_bookings_stripe_payment_intent
    ON bookings (stripe_payment_intent_id)
    WHERE stripe_payment_intent_id IS NOT NULL;
