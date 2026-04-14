# Task 18: Tenant Dashboard Integration

**Goal:** Provide Club Owners with actual data by connecting the Tenant Dashboard (`/dashboard`) to the protected `/api/v1/tenant` backend endpoints.

## Context
The final piece of the Frontend integration puzzle is the Tenant Dashboard. We already deployed security on the backend requiring a `TENANT` or `ADMIN` role. Now, the frontend must safely inject the JWT Bearer token into these requests and populate the analytics and schedules.

## Step 1: Protected Route Wrapper (`src/components/ProtectedRoute.tsx`)
1. Create a `ProtectedRoute` component or modify an existing router check.
2. If `user` in Zustand is missing, redirect to `/` (or trigger Login Modal).
3. If `user.role !== 'TENANT'` (and not `ADMIN`), redirect to `/` with an error toast ("Unauthorized access").
4. Wrap your `/dashboard` routes with this component in `main.tsx` or wherever your router is assembled.

## Step 2: Dashboard Hooks
1. In `src/api/hooks.ts`, add the following:
   - `useTenantStats()`: Queries `GET /api/v1/tenant/stats`. Returns `{ total_revenue, total_bookings }`.
   - `useTenantBookings(status?)`: Queries `GET /api/v1/tenant/bookings`. (Optionally pass status).
   - `useBlockCourt()`: A mutation `POST /api/v1/tenant/courts/{court_id}/block`.

## Step 3: Wiring the Overview Component
1. Find the component rendering the Dashboard Overview (stats).
2. Use `useTenantStats()`. Drop the real numbers into the Revenue and Total Bookings UI widgets. Replace hardcoded `mockStats`.

## Step 4: Wiring the Bookings & Court Management
1. Find the component displaying the schedule or reservations list.
2. Use `useTenantBookings()` to render the live list of users who have booked courts at this club.
3. The UI might have a "Block Court" or "Mark Maintenance" button. Hook this button up to the `useBlockCourt.mutate({ court_id, date, start_time })` mutation.
4. On mutation success, invalidate the `useTenantBookings` and `useCourtAvailability` queries to immediately show the grey `MAINTENANCE` status across the platform.

## Definition of Done
- A standard `USER` cannot access `/dashboard`.
- A logged in `TENANT` sees their real revenue aggregates.
- The `TENANT` can block a slot, and that slot immediately disappears from the frontend search availability.
- `MASTER_ROADMAP.md` tracking is updated.
