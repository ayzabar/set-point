# SETPOINT SAAS - BACKEND ARCHITECTURE & ROADMAP

This document serves as the master blueprint for the Go backend of the SetPoint SaaS platform. You are expected to follow this roadmap meticulously.

## Technology Stack
- **Language:** Go 1.22+
- **HTTP Router:** `go-chi/chi` (Idiomatic, lightweight REST router)
- **Database:** PostgreSQL
- **DB Driver & Toolkit:** `jackc/pgx/v5` and `sqlc` (for type-safe SQL query generation)
- **Caching & Locks:** Redis (`redis/go-redis/v9`)
- **Migrations:** `golang-migrate/migrate`

## Project Structure (Standard Go Layout)
```
/
├── cmd/
│   └── api/          # Main application entry point
├── internal/
│   ├── api/          # HTTP handlers and routing (controllers)
│   ├── service/      # Business logic and use cases
│   ├── repository/   # Data access (sqlc generated code & Redis logic)
│   ├── config/       # Environment & App configuration
│   └── middleware/   # Auth, Logging, Rate Limiting
├── db/
│   ├── migrations/   # SQL migration files
│   └── queries/      # sqlc SQL query files
└── pkg/              # Public reusable utilities (optional)
```

## Booking Engine Concurrency Model (Redis Distributed Lock)
To prevent double-booking, the system leverages Redis to hold a time slot temporarily while the user completes checkout.

1. **Lock Acquisition (Cart Add):**
   - **Action:** User selects `18:00 - 19:00` slot. Frontend calls `POST /api/v1/bookings/lock`.
   - **Logic:** Backend executes `SETNX booking:lock:{court_id}:{YYYY-MM-DD}:{HH:mm} {user_id}`.
   - **TTL:** 10 minutes (`EX 600`).
   - If successful, lock is granted. If failed, return `409 Conflict`.

2. **Availability Calculation (Search):**
   - **Action:** User views club schedule `GET /api/v1/availability?court_id=x&date=y`.
   - **Logic:** Backend fetches `CONFIRMED`/`MAINTENANCE` bookings from Postgres AND fetches matching `booking:lock:*` keys from Redis. Any slot present in either system is marked `UNAVAILABLE`.

3. **Booking Confirmation (Checkout):**
   - **Action:** User submits payment. Frontend calls `POST /api/v1/bookings/confirm`.
   - **Logic:**
     1. Verify lock dynamically in Redis (`GET key == user_id`). If fail, return `400 Bad Request`.
     2. Process dynamic payment (Stripe).
     3. Start Postgres Transaction `BEGIN`.
     4. Insert Booking record with status `CONFIRMED`.
     5. `COMMIT` the transaction.
     6. Delete the Redis lock.

---

## The Execution Phases (Backend)

The Developer Agent (Claude) will execute the following phases via detailed Markdown task files:

### Phase 7: Backend Initialization & Database Setup
- Initialize the Go Module and Directory Structure.
- Set up `go-chi` and a health-check endpoint.
- Configure `docker-compose.yml` for PostgreSQL and Redis.
- Establish `golang-migrate` and create the foundational DB Schema based on `03_DATABASE_SCHEMA.md`.
- Configure `sqlc` and generate the first DB models.
- **Task File:** `docs/tasks/10_backend_init.md`

### Phase 8: Core REST APIs (Read-Only)
- Implement `Clubs` and `Courts` query endpoints.
- Build the `Search` API (find clubs by city and date).
- **Task File:** `docs/tasks/11_core_apis.md`

### Phase 9: Authentication & Tenancy
- Implement JWT based User & Tenant Login.
- Create Guard Middlewares.
- **Task File:** `docs/tasks/12_auth_tenancy.md`

### Phase 10: The Booking Engine (Crucial)
- Implement Redis connection and Lock logic within the Service layer.
- Build the `POST /api/v1/bookings/lock` endpoint.
- Build the `GET /api/v1/availability` endpoint merging Postgres + Redis.
- Build the `POST /api/v1/bookings/confirm` pseudo-payment endpoint.
- **Task File:** `docs/tasks/13_booking_engine.md`

### Phase 11: Tenant Dashboard APIs
- Implement revenue aggregation queries (monthly, weekly).
- Build endpoints for Tenant court blocking (maintenance modes).
- **Task File:** `docs/tasks/14_tenant_dashboard.md`
