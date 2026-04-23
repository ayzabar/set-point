# Backend Architecture

> **Stack:** Go 1.26 · Chi v5 · PostgreSQL 16 · SQLC v1.31 · Redis 7 · Stripe v76 · AWS S3 SDK v2  
> **Last Updated:** 2026-04-23

---

## 1. The Concurrency Engine — Redis Distributed Lock

The core engineering challenge of SetPoint is **preventing double-bookings**. Two users should never be able to reserve the same court at the same time. This is solved with a **Redis SETNX-based distributed lock** combined with **PostgreSQL transactions**.

### How It Works

```mermaid
sequenceDiagram
    participant U1 as User A (Browser)
    participant U2 as User B (Browser)
    participant API as Go Backend
    participant Redis as Redis
    participant Stripe as Stripe API
    participant PG as PostgreSQL

    Note over U1,PG: PHASE 1 — Lock Acquisition

    U1->>API: POST /bookings/lock<br/>{court_id, date, start_time}
    API->>Redis: SETNX booking:lock:{court}:{date}:{time}<br/>value=userA_id, TTL=10min
    Redis-->>API: OK (true — lock acquired)
    API->>PG: GetCourtByID → fetch base_hourly_price
    PG-->>API: Court { price: 350.00 }
    API->>Stripe: Create PaymentIntent(amount=35000, currency=TRY)
    Stripe-->>API: { client_secret: "pi_xxx_secret_yyy" }
    API-->>U1: { status: "locked", client_secret: "pi_xxx_secret_yyy" }

    Note over U1,PG: User B tries to book the same slot

    U2->>API: POST /bookings/lock<br/>{same court, date, time}
    API->>Redis: SETNX booking:lock:{court}:{date}:{time}
    Redis-->>API: false (key already exists)
    API-->>U2: 409 Conflict — "slot is already locked by another user"

    Note over U1,PG: PHASE 2 — Payment & Confirmation (Webhook)

    U1->>Stripe: confirmPayment(client_secret)
    Stripe->>API: POST /webhooks/stripe<br/>event: payment_intent.succeeded
    API->>API: Verify Stripe-Signature header
    API->>API: Extract metadata (user_id, court_id, date, times)
    API->>PG: BEGIN TX → CreateBooking(status=CONFIRMED) → COMMIT
    PG-->>API: Booking { id: "xxx" }
    API->>Redis: DEL booking:lock:{court}:{date}:{time}
    API-->>Stripe: 200 OK
```

### Lock Key Format

```
booking:lock:{courtUUID}:{YYYY-MM-DD}:{HH:MM}
```

Example: `booking:lock:a1b2c3d4-...:2026-04-25:14:00`

### Lock Properties

| Property | Value | Purpose |
|---|---|---|
| **Command** | `SETNX` | Atomic set-if-not-exists — race-condition-proof |
| **Value** | User UUID | Identifies lock owner |
| **TTL** | 10 minutes | Auto-expires if user abandons checkout |
| **Rollback** | `DEL` on Stripe failure | If PaymentIntent creation fails, lock is immediately released |

### Availability Grid Generation

The `GetAvailability` method builds a full-day time slot grid (08:00–22:00) by merging two data sources:

```mermaid
flowchart LR
    PG[(PostgreSQL<br/>CONFIRMED +<br/>MAINTENANCE<br/>bookings)] --> MERGE
    REDIS[(Redis<br/>Active lock keys<br/>via KEYS pattern)] --> MERGE
    MERGE[Merge Engine] --> GRID["14 Hourly Slots<br/>status: AVAILABLE / PENDING / CONFIRMED / MAINTENANCE"]
```

1. **PostgreSQL query** — fetches all `CONFIRMED` and `MAINTENANCE` bookings for the court+date
2. **Redis KEYS scan** — pattern `booking:lock:{courtID}:{date}:*` finds active locks
3. **Merge** — for each hour 08:00–22:00:
   - If booked in Postgres → status = `CONFIRMED` or `MAINTENANCE`
   - If locked in Redis → status = `PENDING`
   - Otherwise → status = `AVAILABLE`

> ⚠️ **Note:** `KEYS` is used for lock scanning. In production at scale, this should be replaced with `SCAN` or a Redis Set to avoid blocking.

### Transactional Booking Confirmation

When a Stripe webhook fires `payment_intent.succeeded`:

```go
tx, _ := pool.Begin(ctx)          // 1. Start PG transaction
qtx := queries.WithTx(tx)         // 2. SQLC transaction wrapper
qtx.CreateBooking(ctx, params)    // 3. INSERT with status=CONFIRMED
tx.Commit(ctx)                    // 4. Commit atomically
rdb.Del(ctx, lockKey)             // 5. Release Redis lock
```

The booking is created inside a **PostgreSQL transaction** to ensure atomicity. If the insert fails, the transaction rolls back and the lock remains (allowing retry).

---

## 2. Authentication & Middleware

### JWT Token Structure

Tokens are issued via **HMAC-SHA256** (`HS256`) with a 24-hour expiry:

```json
{
  "sub": "user-uuid",
  "role": "USER | TENANT | ADMIN",
  "tenant_id": "tenant-uuid (only for TENANT role)",
  "exp": 1745448000,
  "iat": 1745361600
}
```

### Middleware Chain

```mermaid
flowchart TD
    REQ[Incoming HTTP Request] --> CORS
    CORS[CORS Handler<br/>Allowed Origins from config] --> LOG
    LOG[Chi Logger<br/>Request logging] --> REC
    REC[Chi Recoverer<br/>Panic recovery] --> RID
    RID[Chi RequestID<br/>X-Request-Id header] --> RIP
    RIP[Chi RealIP<br/>X-Forwarded-For parsing] --> ROUTE

    ROUTE{Route Group?}
    ROUTE -->|Public| PUB[Public Handlers<br/>No auth required]
    ROUTE -->|Protected| AUTH_MW

    AUTH_MW[AuthMiddleware<br/>Parse Authorization header<br/>Validate JWT<br/>Inject claims into context] --> HANDLER
    AUTH_MW -->|Invalid/Missing| REJECT[401 Unauthorized]

    HANDLER{Role Check?}
    HANDLER -->|User routes| USER_H[User Handlers<br/>Profile, Bookings, Reviews]
    HANDLER -->|Tenant routes| ROLE_MW

    ROLE_MW[RequireRole TENANT, ADMIN<br/>Check claims.Role] --> TENANT_H[Tenant Handlers<br/>Dashboard, Courts, Upload]
    ROLE_MW -->|Wrong role| FORBID[403 Forbidden]
```

### AuthMiddleware Implementation

```
1. Extract "Authorization" header
2. Split "Bearer <token>"
3. Call authSvc.ParseToken(token) → validates signature, expiry
4. Inject *Claims into request context via context.WithValue()
5. Call next handler
```

### RequireRole Middleware

```
1. Extract Claims from context (via GetClaims)
2. Check claims.Role against allowed roles set
3. If allowed → pass through
4. If not → 403 Forbidden
```

### Password Security

- Passwords are hashed with **bcrypt** at `DefaultCost` (currently 10 rounds)
- Raw passwords are never stored or logged
- Password updates re-hash and overwrite the `password_hash` column

---

## 3. Database Interaction Pattern — SQLC

### Philosophy: SQL-First, ORM-Free

SetPoint deliberately avoids heavyweight ORMs (GORM, Ent) in favor of **SQLC** — a compile-time SQL-to-Go code generator.

### How It Works

```mermaid
flowchart LR
    SQL["db/queries/*.sql<br/>Raw SQL with annotations"] -->|sqlc generate| GO["internal/repository/*.go<br/>Type-safe Go functions"]
    MIG["db/migrations/*.sql<br/>Schema definitions"] -->|sqlc reads schema| GO
    CONFIG["sqlc.yaml<br/>Engine: postgresql<br/>Package: repository"] --> GO
```

### SQLC Configuration

```yaml
version: "2"
sql:
  - engine: "postgresql"
    queries: "db/queries/"
    schema: "db/migrations/"
    gen:
      go:
        package: "repository"
        out: "internal/repository"
        sql_package: "pgx/v5"
        emit_json_tags: true
        emit_interface: true
```

### Generated Code

For each SQL query annotated with `-- name: QueryName :one/:many/:exec`, SQLC generates:

| Annotation | Generated Return |
|---|---|
| `:one` | Single struct (e.g., `Booking`) |
| `:many` | Slice of structs (e.g., `[]Court`) |
| `:exec` | No return (e.g., `UPDATE`) |

Example SQL → Go mapping:

```sql
-- name: GetConfirmedBookingsForCourtDate :many
SELECT * FROM bookings
WHERE court_id = $1 AND start_time >= $2 AND start_time < $3
  AND status IN ('CONFIRMED', 'MAINTENANCE')
ORDER BY start_time;
```

Generates:

```go
func (q *Queries) GetConfirmedBookingsForCourtDate(
    ctx context.Context,
    arg GetConfirmedBookingsForCourtDateParams,
) ([]Booking, error)
```

### Query Files

| File | Queries | Purpose |
|---|---|---|
| `users.sql` | `CreateUser`, `GetUserByEmail`, `GetUserByID`, `UpdateUser`, `UpdateUserPassword`, `UpdateUserAvatar` | User CRUD and auth |
| `tenants.sql` | `ListTenants`, `GetTenantByID`, `GetTenantsByCity`, `UpdateTenantImageURL`, `RecalcTenantRating` | Tenant listing with aggregated court data |
| `courts.sql` | `ListCourtsByTenant`, `GetCourtByID`, `CreateCourt`, `UpdateCourt`, `DeleteCourt` | Court CRUD |
| `bookings.sql` | `GetBookingsForCourt`, `GetConfirmedBookingsForCourtDate`, `CreateBooking`, `GetUserBookings` | Booking lifecycle |
| `reviews.sql` | `ListReviewsByTenant`, `CreateReview`, `HasUserReviewedBooking`, `GetBookingByID` | Reviews + duplicate check |
| `dashboard.sql` | `GetMonthlyRevenue`, `GetTenantBookings`, `GetTenantBookingsByStatus`, `VerifyCourtOwnership`, `CreateMaintenanceBlock` | Tenant analytics + court blocking |

### Advanced SQL Patterns

**Aggregated Tenant Listings:**
```sql
-- Computes min price and primary surface type across all courts
SELECT t.*, 
    COALESCE(MIN(c.base_hourly_price), 0)::NUMERIC AS min_hourly_price,
    COALESCE((MODE() WITHIN GROUP (ORDER BY c.surface_type))::TEXT, '') AS primary_surface_type
FROM tenants t
LEFT JOIN courts c ON c.tenant_id = t.id
GROUP BY t.id;
```

**Live Rating Recalculation:**
```sql
-- Triggered after every new review
UPDATE tenants
SET rating = (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE tenant_id = $1)
WHERE id = $1;
```

---

## 4. Service Layer Architecture

The backend follows a **clean three-layer architecture**:

```mermaid
flowchart TB
    H["Handler Layer<br/>internal/api/<br/>HTTP parsing, validation, response writing"] --> S
    S["Service Layer<br/>internal/service/<br/>Business logic, orchestration"] --> R
    R["Repository Layer<br/>internal/repository/<br/>SQLC-generated DB access"]

    S --> REDIS[(Redis)]
    S --> STRIPE[Stripe SDK]
    S --> S3[AWS S3 SDK]
```

### Service Registry

| Service | Dependencies | Responsibilities |
|---|---|---|
| `AuthService` | Queries, JWT Secret | Register, Login, Token generation/parsing, Profile CRUD, Password hashing |
| `BookingService` | Queries, PG Pool, Redis | Lock acquisition (SETNX), availability grid, booking confirmation from webhook |
| `TenantService` | Queries | List tenants (with aggregated court data), get by ID, update image |
| `CourtService` | Queries | Court CRUD for tenant owners, price handling with `pgtype.Numeric` |
| `DashboardService` | Queries | Monthly revenue stats, booking lists, court ownership verification, maintenance blocks |
| `ReviewService` | Queries | List reviews, create with ownership/status/duplicate validation, user booking history |
| `UploadService` | AWS S3 Client | File validation (type + size), content-addressed upload (SHA-256 key), public URL generation |

---

## 5. API Route Reference

### Public Endpoints

| Method | Path | Handler | Description |
|---|---|---|---|
| `GET` | `/api/v1/health` | `HealthHandler.Check` | Liveness probe |
| `GET` | `/api/v1/tenants` | `TenantHandler.List` | List all tenants (optional `?city=` filter) |
| `GET` | `/api/v1/tenants/{tenantID}` | `TenantHandler.GetByID` | Get single tenant with aggregated court data |
| `GET` | `/api/v1/tenants/{tenantID}/courts` | `CourtHandler.ListByTenant` | List courts for a tenant |
| `GET` | `/api/v1/tenants/{tenantID}/reviews` | `ReviewHandler.ListByTenant` | List reviews for a tenant |
| `GET` | `/api/v1/courts/{courtID}/availability` | `BookingHandler.Availability` | Full-day availability grid (`?date=YYYY-MM-DD`) |
| `POST` | `/api/v1/auth/register` | `AuthHandler.Register` | Create user account |
| `POST` | `/api/v1/auth/login` | `AuthHandler.Login` | Authenticate, returns JWT |

### Protected Endpoints (Require JWT)

| Method | Path | Handler | Description |
|---|---|---|---|
| `GET` | `/api/v1/me` | `AuthHandler.Me` | Get current user profile |
| `PUT` | `/api/v1/me` | `AuthHandler.UpdateMe` | Update name, email, phone, password |
| `POST` | `/api/v1/me/avatar` | `AuthHandler.UploadAvatar` | Upload avatar image (multipart) |
| `POST` | `/api/v1/bookings/lock` | `BookingHandler.Lock` | Acquire slot lock + create PaymentIntent |
| `GET` | `/api/v1/bookings/me` | `ReviewHandler.UserBookings` | Get user's booking history |
| `POST` | `/api/v1/bookings/{bookingID}/reviews` | `ReviewHandler.Create` | Submit review for a past booking |

### Webhook Endpoint (Stripe-Verified)

| Method | Path | Handler | Description |
|---|---|---|---|
| `POST` | `/api/v1/webhooks/stripe` | `WebhookHandler.HandleStripe` | Stripe webhook — confirms bookings on `payment_intent.succeeded` |

### Tenant Dashboard Endpoints (TENANT/ADMIN only)

| Method | Path | Handler | Description |
|---|---|---|---|
| `GET` | `/api/v1/tenant/stats` | `DashboardHandler.Stats` | Monthly revenue + booking count |
| `GET` | `/api/v1/tenant/bookings` | `DashboardHandler.Bookings` | List tenant's bookings (optional `?status=` filter) |
| `GET` | `/api/v1/tenant/courts` | `CourtHandler.ListOwn` | List courts owned by authenticated tenant |
| `POST` | `/api/v1/tenant/courts` | `CourtHandler.Create` | Create new court |
| `PUT` | `/api/v1/tenant/courts/{courtID}` | `CourtHandler.Update` | Update court details |
| `DELETE` | `/api/v1/tenant/courts/{courtID}` | `CourtHandler.Delete` | Delete a court |
| `POST` | `/api/v1/tenant/courts/{courtID}/block` | `DashboardHandler.BlockCourt` | Create maintenance block |
| `POST` | `/api/v1/tenant/upload` | `UploadHandler.UploadImage` | Upload club image |

---

## 6. Database Migrations

| # | File | Changes |
|---|---|---|
| 001 | `init_schema.up.sql` | Core tables: `tenants`, `users`, `courts`, `bookings` + enums + indexes |
| 002 | `booking_unique_idx.up.sql` | Unique constraint on `bookings(court_id, start_time)` to prevent DB-level duplicates |
| 003 | `add_court_pricing.up.sql` | `base_hourly_price NUMERIC(10,2)` column on `courts` |
| 004 | `add_reviews.up.sql` | `reviews` table + unique index on `booking_id` + tenant index |
| 005 | `add_user_avatar.up.sql` | `avatar_url TEXT` column on `users` |
| 006 | `add_user_phone.up.sql` | `phone TEXT` column on `users` |
| 007 | `add_tenant_coordinates.up.sql` | `latitude FLOAT8`, `longitude FLOAT8` columns on `tenants` |

---

## 7. Graceful Shutdown

The server implements graceful shutdown via `signal.NotifyContext`:

```go
ctx, stop := signal.NotifyContext(ctx, syscall.SIGINT, syscall.SIGTERM)
defer stop()

go func() { srv.ListenAndServe() }()

<-ctx.Done()
shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
defer cancel()
srv.Shutdown(shutdownCtx)
```

- **SIGINT/SIGTERM** triggers shutdown
- In-flight requests get **5 seconds** to complete
- PostgreSQL pool and Redis client are closed via `defer`
