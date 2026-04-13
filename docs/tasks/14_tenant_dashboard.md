# Task 14: Tenant Dashboard APIs

**Goal:** Implement the aggregation and management endpoints required by the Club Owner (Tenant) Dashboard. These will allow tenants to view their earnings, upcoming schedules, and block courts for maintenance.

## Context
The tenant dashboard in the frontend (Task 06) expects rich data metrics: total revenue, court utilization, and a schedule view. You will utilize your `RequireRole("TENANT")` middleware to secure these endpoints and ensure tenants can **only** query data for their own `tenant_id` (extracted from the JWT context).

## Step 1: Protected Dashboard Router Group
In `cmd/api/main.go`, create a new router group under `/api/v1/tenant`. 
Apply the `AuthMiddleware` and `RequireRole("TENANT")`.
Create `internal/api/dashboard_handler.go` and `internal/service/dashboard_service.go`.

## Step 2: The Endpoints
Implement the following:

### 1. `GET /api/v1/tenant/stats`
- **Service Logic:** 
  - Using the extracted `tenant_id` from the context, query PostgreSQL to calculate:
    - Total Revenue for the current month (Sum of `price` for `CONFIRMED` bookings).
    - Total bookings count.
  - *Tip:* You will need a custom `sqlc` query in `db/queries/dashboard.sql` that joins `bookings` and `courts` where `courts.tenant_id = $1`.
- **Response:** `{ "total_revenue": 15000, "total_bookings": 42 }`

### 2. `GET /api/v1/tenant/bookings`
- **Query Params:** `?status=CONFIRMED` (optional).
- **Service Logic:** Fetch a list of recent or upcoming bookings specifically belonging to the courts owned by this `tenant_id`. 
- **Response:** Array of enriched booking objects (including user name and court name).

### 3. `POST /api/v1/tenant/courts/{court_id}/block`
- **Service Logic:**
  - Verify that the `court_id` actually belongs to the authenticated `tenant_id` (Security Check).
  - Insert a `bookings` record for the specified date and time slot with status = `MAINTENANCE`.
- **Response:** `201 Created`. (This will automatically cause the Availability mechanism from Task 13 to mark this slot as UNAVAILABLE for users).

## Step 3: SQL Queries
Create `db/queries/dashboard.sql` and run `make sqlc`.
Required queries:
- `GetMonthlyRevenue(tenantID)`
- `GetTenantBookings(tenantID)`
- `VerifyCourtOwnership(courtID, tenantID)`

## Definition of Done
- `AuthMiddleware` accurately extracts `tenant_id` and restricts cross-tenant data leaks.
- `GET /api/v1/tenant/stats` returns accurate numeric aggregations.
- `POST /api/v1/tenant/courts/{court_id}/block` blocks the slot so regular users cannot book it.
- `MASTER_ROADMAP.md` is updated marking Phase 11 as complete.
