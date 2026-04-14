# Task 17: Booking Flow (Redis Lock & Confirm)

**Goal:** Integrate the core concurrency engine into the frontend. You will wire the visual availability grid to the live `/availability` endpoint, implement the "Add to Cart (Lock)" mutation, and finalize checkout with the `/confirm` endpoint.

## Context
This is the most critical flow of the application. The user sees a calendar grid of available hours. When they click "18:00", the frontend must silently `POST` to the `lock` endpoint. If successful, the user is pushed to `/checkout` and given exactly 10 minutes (handled in the backend) to complete `POST .../confirm`. 

## Step 1: Availability React Query Hooks
1. In `src/api/hooks.ts`, create `useCourtAvailability(courtId, date)`. This should fetch `GET /api/v1/courts/{courtID}/availability?date=YYYY-MM-DD`.
2. In the `ClubDetail` page's `BookingSidebar` (or wherever the calendar/time grid is located), use this hook. Select a specific court and a default date (e.g., today).
3. The backend returns an array of `TimeSlot` objects with `status: AVAILABLE | PENDING | CONFIRMED | MAINTENANCE`.
4. Render the time grid dynamically:
   - Green / Clickable for `AVAILABLE`.
   - Gray / Disabled for `CONFIRMED` or `MAINTENANCE`.
   - Yellow / Locked for `PENDING`.

## Step 2: The Lock Mutation (Cart Logic)
1. In `hooks.ts`, create `useLockSlot()`, which wraps a React Query `useMutation` pointing to `POST /api/v1/bookings/lock`. The payload must be: `{ court_id, date, start_time }`.
2. When a user clicks an `AVAILABLE` slot in the GUI:
   - Check if they are logged in via your `Zustand` store. If not, open the `LoginModal` (Task 15).
   - If they are logged in, trigger `useLockSlot.mutate()`.
3. **On Success (`200 OK`):** 
   - Store the selected booking details (`court_id`, `date`, `start_time`, `price`) inside a new Zustand store slice (`useCartStore` or similar) so the Checkout page can read it.
   - Use `useNavigate()` to route the user to `/checkout`.
4. **On Error (`409 Conflict`):**
   - Show a Toast or error message ("Sorry, this slot was just taken!").
   - Invalidate the `useCourtAvailability` query to refresh the grid instantly.

## Step 3: Checkout & Confirmation (`src/pages/Checkout.tsx`)
1. In `hooks.ts`, create `useConfirmBooking()`, a mutation pointing to `POST /api/v1/bookings/confirm`. Payload: `{ court_id, date, start_time, end_time, payment_token }`.
2. On the `/checkout` page:
   - Read the locked slot info from your Zustand cart store. If the store is empty, redirect back to `/` (safety catch).
   - When the user clicks "Complete Payment", trigger `useConfirmBooking.mutate({ ...cartData, payment_token: "tok_mock", end_time: "calculated_time" })`.
3. **On Success (`201`):**
   - Clear the Zustand cart store.
   - Navigate to the `/booking-confirmed` (Task 05) view.

## Definition of Done
- Clicking a slot visually locks it, calls `/lock`, and pushes to `/checkout`.
- Clicking checkout calls `/confirm` and routes to the Success screen.
- Trying to book an already locked slot gracefully handles the `409` conflict.
- `MASTER_ROADMAP.md` tracking is updated.
