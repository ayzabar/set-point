# Task 11: Core REST APIs (Read-Only)

**Goal:** Implement the primary read-only endpoints for the platform, enabling the frontend to fetch Clubs (Tenants), Courts, and perform City-based Searches.

## Context
Now that the database and router are initialized (Task 10), we will build the foundational "Read" APIs. These APIs are crucial for the Landing Page and Search Results Page to transition from mocked TS data to live data. 

**Note on Availability:** The `search` and `courts` endpoints should focus purely on resolving the static profile data for now. Resolving actual "Available Time Slots" and merging with Redis locks is reserved for Phase 10 (Task 13).

## Step 1: Handlers and Services Structure
Inside the `backend/` directory:
1. Create `internal/service/tenant_service.go` and `internal/service/court_service.go`. These should accept the `*repository.Queries` (sqlc) to fetch data.
2. Create `internal/api/tenant_handler.go` and `internal/api/court_handler.go`. 

## Step 2: The Endpoints
Implement the following endpoints and register them in `cmd/api/main.go` under the `/api/v1` chi router group:

### 1. `GET /api/v1/tenants` (Search)
- **Query Params:** `?city=Ankara` (optional filter).
- **Service Logic:** Fetch tenants from the DB using a sqlc query. If `city` is provided, filter by `city` using an `ILIKE` or explicit match.
- **Response:** Array of `Tenant` JSON objects (id, name, address, city, rating, imageUrl).

### 2. `GET /api/v1/tenants/{tenantID}` 
- **Path Param:** `tenantID` (UUID).
- **Service Logic:** Fetch the specific tenant details. If not found, return `404 Not Found`.
- **Response:** Single `Tenant` JSON object.

### 3. `GET /api/v1/tenants/{tenantID}/courts`
- **Path Param:** `tenantID` (UUID).
- **Service Logic:** Fetch all courts associated with the given `tenantID`.
- **Response:** Array of `Court` JSON objects (id, tenantId, name, surfaceType, isIndoor).

## Step 3: sqlc Queries
To support the services above, make sure you add the following to `db/queries/tenants.sql` and `db/queries/courts.sql` and run `make sqlc`:
- `ListTenants`
- `ListTenantsByCity`
- `GetTenant`
- `ListCourtsByTenant`

## Step 4: Testing & Wiring
- Ensure handlers map the DB structs cleanly to JSON structs (e.g. converting `pgtype.UUID` to string).
- Run `make run` to boot up the API.
- Use `curl` to test the three endpoints with some mock data you manually insert into postgres, or just verify empty JSON arrays `[]` return perfectly with `200 OK`.

## Definition of Done
- Chi router correctly routes `GET /api/v1/tenants`, `GET /api/v1/tenants/{id}`, and `GET /api/v1/tenants/{id}/courts`.
- Service layer successfully maps sqlc responses.
- `make build` and `make run` succeed without errors.
- `MASTER_ROADMAP.md` is updated marking Task 11 as complete.
