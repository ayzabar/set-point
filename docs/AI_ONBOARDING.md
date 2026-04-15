# AI System Onboarding Context: SetPoint SaaS

**Target Audience:** Any AI Agent (Claude, ChatGPT, etc.) onboarded to maintain, debug, or extend this application.
**Project Goal:** A B2B2C Multi-Tenant Tennis Court Booking Platform.

## 1. Global Tech Stack
- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4.
- **Frontend Networking & State:** `axios` (with Bearer interceptors), `@tanstack/react-query` v5 for remote state/caching, `zustand` for local auth persisting schemas.
- **Backend:** Go 1.22+, `go-chi/chi` v5 router.
- **Database:** PostgreSQL 15 (queries generated exclusively by `sqlc` with `jackc/pgx/v5` driver).
- **In-Memory & Locks:** Redis 7 (via `redis/go-redis/v9`).
- **Migrations:** `golang-migrate/migrate`.

## 2. Platform Actors & Roles (RBAC)
- **`USER`**: Can search tenants, view courts, and book slots.
- **`TENANT`**: Club owners. They can access `/api/v1/tenant/...` routes to view revenue, scheduled bookings, and block/open their own courts.
- **`ADMIN`**: Platform super-users.

## 3. The Concurrency Engine (Crucial Architecture)
SetPoint handles highly concurrent booking requests to prevent double-booking. Do not alter this sequence without strict consideration.
1. **The Lock (POST `/bookings/lock`)**: When a user selects a time, Go sets a Redis distributed lock: `SETNX booking:lock:{court_id}:{YYYY-MM-DD}:{HH:mm} {user_id} EX 600`. The user gets 10 minutes to pay.
2. **The Availability Grid (GET `/courts/{id}/availability`)**: This endpoint queries both Postgres (for `CONFIRMED`/`MAINTENANCE` slots) and Redis (for `booking:lock:*` keys). It merges them, returning `AVAILABLE`, `PENDING` (Locked by someone), or `CONFIRMED`.
3. **The Confirmation (POST `/bookings/confirm`)**: At checkout, Go verifies `GET {redis_key} == current_user_id`. If valid, it starts a Postgres `TX`, inserts the booking with status `CONFIRMED`, commits, and `DEL`etas the Redis key.
4. **Postgres Safety Net**: The `bookings` table has a `UNIQUE(court_id, start_time) WHERE status != 'AVAILABLE'` constraint preventing any DB-level overlap.

## 4. Frontend Security & Auth
- **JWT Storage:** The `LoginModal` hits `POST /api/v1/auth/login`. The resulting JWT is decoded (extracting `sub`, `role`, `tenant_id`) and stored via `Zustand` (with local storage persistence).
- **Axios Interceptor:** Every outgoing request passes through `src/api/client.ts`, which silently attaches `Authorization: Bearer <token>`.
- **401 Global Handling:** If a token expires, the Axios response interceptor intercepts the `401 Unauthorized`, calls Zustand's `logout()` method, and triggers `window.location.href = '/'`.
- **Protected Routes:** React Router uses a `<ProtectedRoute>` wrapper to reject standard users from navigating to `/admin/...` dashboard views.

## 5. File System Topology
- **Frontend / UI:** Look in `src/pages` for strict isolated views and `src/components` for shared elements. `src/api/hooks.ts` contains all `react-query` definitions.
- **Backend / API:** Go logic rests in `backend/internal/`. Use `api/*.go` for HTTP Handlers, `service/*.go` for business/Redis logic, and `repository/*.sql.go` for DB access (DO NOT EDIT THESE DIRECTLY, edit `db/queries` and run `make sqlc`).

## 6. How To Assist from Here
The master roadmap has been 100% completed. If you are tasked to modify the system:
- **Do not introduce heavy ORMs** (like GORM). Stick to raw SQL in `db/queries` and `make sqlc`.
- **Do not introduce Redux**. Keep global client state in Zustand, and server state in React Query.
- **Respect Boundaries**: The backend enforces `tenant_id` context natively inside the HTTP request context. Always extract claims securely via `middleware.GetClaims(ctx)`.
