DROP INDEX IF EXISTS idx_bookings_stripe_payment_intent;
ALTER TABLE bookings
    DROP COLUMN IF EXISTS stripe_payment_intent_id;
