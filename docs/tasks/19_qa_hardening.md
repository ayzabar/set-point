# Task 19: QA, Audit & Hardening

**Goal:** Fortify the application against crashes, edge case vulnerabilities, and race conditions by implementing critical backend and frontend safeguards, and proving them via a stress test script.

## Step 1: Postgres Last Line of Defense
The PostgreSQL table `bookings` currently lacks a strict unique constraint. If Redis crashes, a double-booking could happen.
1. Create a new migration file: `db/migrations/002_booking_unique_idx.up.sql`
2. Add a conditional unique index that only applies to reserved slots:
   ```sql
   CREATE UNIQUE INDEX idx_bookings_unique_active 
   ON bookings (court_id, start_time) 
   WHERE status != 'AVAILABLE';
   ```
3. Run `make migrateup`.

## Step 2: Global Panic Recovery
Our Go `chi` router will terminate the server if a programmer error causes a panic in any endpoint.
1. Open `backend/cmd/api/main.go`.
2. Import `github.com/go-chi/chi/v5/middleware`.
3. Add `r.Use(middleware.Recoverer)` explicitly to the router before any other custom routing or middleware.

## Step 3: Frontend Token Expiration (UX)
If a user is logged in but their 24h JWT expires, their API calls will silently fail with `401 Unauthorized`.
1. Open `src/api/client.ts`.
2. Add a `response` interceptor to catch `401` errors.
3. If intercepted, invoke `useAuthStore.getState().logout()` (or your equivalent Zustand clear function).
4. Optionally redirect the user to `/` using `window.location.href = '/'` or standard router logic so they know they are logged out.

## Step 4: Concurrency Stress Test Script 
We need mathematical proof that our Booking Engine handles brutal traffic.
1. In the `backend` folder, create a new subpackage: `cmd/stress/main.go`.
2. Write a script that spins up **50 concurrent goroutines** using a `sync.WaitGroup`.
3. Each goroutine should blindly send a `POST` request to `http://localhost:8080/api/v1/bookings/lock` for the exact same `court_id` and `start_time`, simulating 50 users clicking "18:00" on a Friday night at the exact same millisecond.
4. Tally the HTTP response codes across the 50 runs.
5. **Expected Output:** The script must print exactly **1 success (200 OK)** and **49 failures (409 Conflict)**.
6. Tip: Use a hardcoded `user_id` and token for the curl simulation inside your script to pass the Auth Middleware. 

## Definition of Done
- `idx_bookings_unique_active` is live in PostgreSQL.
- The Go backend gracefully catches `panic()` and returns `500 Server Error`.
- The Frontend Axios interceptor forcefully logs out an expired user.
- The `cmd/stress` script compiles, runs, and strictly outputs `1x 200` and `49x 409`, proving the lock engine is airtight.
- Update `MASTER_ROADMAP.md` tracking.
