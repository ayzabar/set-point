# Task 13: The Booking Engine & Distributed Redis Lock

**Goal:** Implement the core business logic of SetPoint—concurrent booking management. You will build a Redis-backed locking mechanism to safely "hold" a tennis court time slot for a user while they complete their checkout, preventing double-bookings.

## Context
When a user clicks an available slot (e.g., 18:00), the frontend calls a `lock` endpoint. The slot becomes temporarily unavailable (`PENDING`) for 10 minutes. If checkout succeeds within those 10 minutes, the lock is translated into a permanent PostgreSQL `CONFIRMED` booking.

- Important: Ensure `redis/go-redis/v9` is installed and initialized in `cmd/api/main.go`. Pass the `*redis.Client` down to your `BookingService`.

## Step 1: Redis Initialization & Service Structure
1. Add a Redis initialization function in `main.go` that connects to your dockerized Redis (`localhost:6379`).
2. Create `internal/service/booking_service.go` and `internal/api/booking_handler.go`.
   - `BookingService` must hold references to both `*repository.Queries` (PostgreSQL) and `*redis.Client`.

## Step 2: Lock Endpoint (Add to Cart)
- **Endpoint:** `POST /api/v1/bookings/lock` 
- **Protected:** Yes (Requires `USER` role via `AuthMiddleware`).
- **Request Body:** `{ "court_id": "uuid", "date": "YYYY-MM-DD", "start_time": "18:00" }`
- **Service Logic:**
  1. Construct Redis Key: `booking:lock:{court_id}:{date}:{start_time}`
  2. Execute a SETNX: `SetNX(ctx, key, user_id, 10 * time.Minute)`.
  3. If `SetNX` returns true: The lock is acquired. Return `200 OK`.
  4. If `SetNX` returns false: Someone else holds the lock. Return `409 Conflict`.

## Step 3: Availability Engine (Search & Detail)
- **Endpoint:** `GET /api/v1/courts/{courtID}/availability?date=YYYY-MM-DD`
- **Protected:** No (Public).
- **Service Logic:**
  1. Fetch existing PostgreSQL Bookings for this court and date (where status = `CONFIRMED` or `MAINTENANCE`).
  2. Fetch active Redis locks for this court and date using `redis.Keys(ctx, "booking:lock:{court_id}:{date}:*")`.
  3. Generate the absolute daily operating hours (e.g., 08:00 to 22:00 in 1-hour increments).
  4. For each hour, determine status:
     - If it matches a Postgres booking -> `CONFIRMED`.
     - If it matches a Redis lock -> `PENDING`.
     - Otherwise -> `AVAILABLE`.
- **Response:** JSON array of `TimeSlot` objects representing the whole day's availability.

## Step 4: Checkout & Confirmation
- **Endpoint:** `POST /api/v1/bookings/confirm`
- **Protected:** Yes (Requires `USER` role).
- **Request Body:** `{ "court_id": "uuid", "date": "YYYY-MM-DD", "start_time": "18:00", "end_time": "19:00", "payment_token": "tok_mock" }`
- **Service Logic:**
  1. Determine the Redis key.
  2. Verify the Redis key's value exactly equals the authenticated `user_id`. If not, return `400 Bad Request` (Lock expired or not owned).
  3. (Mock Payment happens here - just assume it succeeds).
  4. Start DB Transaction (`repository.BeginTx` if you generated it, or standard SQL Tx).
  5. Insert the `bookings` record into Postgres, with status `CONFIRMED`.
  6. Commit Transaction.
  7. Delete the Redis key (`redis.Del`).
- **Response:** `201 Created` with the Booking ID.

## Step 5: Testing
- Verify you cannot `lock` the same slot twice.
- Verify that locking a slot immediately changes the output of the `/availability` endpoint to `PENDING`.
- Confirm checkout deletes the lock and returns a permanent DB record.

## Definition of Done
- `BookingService` seamlessly orchestrates Redis and Postgres.
- The 3 endpoints function as described.
- Update `MASTER_ROADMAP.md` tracking.
