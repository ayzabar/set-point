# Task 21: Dynamic DB Pricing

**Goal:** Replace the mocked constant `$150.00` price with actual `base_hourly_price` determined per specific Court from the database. 

## Step 1: PostgreSQL Migration
1. Create `backend/db/migrations/003_add_court_pricing.up.sql`.
   ```sql
   ALTER TABLE courts ADD COLUMN base_hourly_price NUMERIC(10,2) NOT NULL DEFAULT 150.00;
   ```
2. Create `003_add_court_pricing.down.sql` to drop the column.
3. Run `make migrateup`.

## Step 2: SQLC Queries Update
1. Check `backend/db/queries/courts.sql`. If you are selecting `*`, `base_hourly_price` will now be part of your `repository.Court` struct.
2. Ensure you run `make sqlc` to regenerate the Go structs.

## Step 3: Booking Service Refactor
1. Open `backend/internal/service/booking_service.go`
2. Delete `const defaultPrice = 150.00`.
3. In `ConfirmBooking` (or wherever Pricing is evaluated during the Stripe Intent creation soon), you must fetch the Court DB object using `queries.GetCourt(ctx, courtUUID)`.
4. Extrapolate the duration: `endTime - startTime = hours_duration`.
5. `finalPrice = court.BaseHourlyPrice * hours_duration`.
6. Use this `finalPrice` when executing `queries.CreateBooking()`.

## Definition of Done
- A tenant can technically have one court costing `$100` and another costing `$250`.
- The Checkout calculation relies on `hours_duration * court.base_hourly_price` instead of a hardcoded constant.
