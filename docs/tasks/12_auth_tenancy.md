# Task 12: Authentication & Tenancy Middlewares

**Goal:** Implement JWT-based authentication and Role-Based Access Control (RBAC) middlewares to secure the platform. 

## Context
SetPoint is a B2B2C Multi-Tenant SaaS. We have regular `USER`s (booking courts), `TENANT`s (club owners managing their own courts), and `ADMIN`s. We need robust middlewares to extract the authenticated user from the JWT and inject their context into HTTP requests natively using `context.WithValue`.

## Step 1: Database Migration Update (If necessary)
If the initial `users` table migration did not include a password hash field, create a new migration (`002_add_password_hash.up.sql`) to add a `password_hash VARCHAR(255)` column to the `users` table. Regenerate `sqlc` models if you do this.

## Step 2: Authentication Handler
1. Create `internal/service/auth_service.go` and `internal/api/auth_handler.go`.
2. Implement `POST /api/v1/auth/login`:
   - Accept JSON body `{ "email": "...", "password": "..." }`.
   - Verify the password (using `golang.org/x/crypto/bcrypt`).
   - If successful, generate a JWT (using `github.com/golang-jwt/jwt/v5`).
   - The JWT payload (Claims) must at least contain:
     - `sub`: `user_id`
     - `role`: `USER` | `TENANT` | `ADMIN`
     - `tenant_id`: Include this conditionally if the user's role is `TENANT`.
     - `exp`: Expiration time (e.g., 24 hours).
   - Return `{ "token": "ey..." }`.

## Step 3: JWT Middleware
1. Create `internal/middleware/auth.go`.
2. Build an `AuthMiddleware()` that parses the `Authorization: Bearer <token>` header.
3. Validate the token signature using a secret key (loaded via `internal/config`).
4. If valid, extract the Claims and place them into the `http.Request` context using a strongly-typed Go context key (e.g., `context.WithValue(r.Context(), CtxUserKey, claims)`).
5. If missing or invalid, return `401 Unauthorized`.

## Step 4: Role/Tenancy Guard Middlewares
1. Add `RequireRole(roles ...string)` middleware to explicitly restrict certain endpoints (e.g., `RequireRole("TENANT", "ADMIN")`).
2. Add a pseudo-protected endpoint `GET /api/v1/me` in `auth_handler.go` that uses `AuthMiddleware` to return the currently logged-in user's data from the Context.

## Step 5: Testing & Wiring
- Ensure your `go.mod` includes the necessary `bcrypt` and `jwt` packages.
- Test generating a hashed password manually or by adding a temporary `POST /api/v1/auth/register` endpoint just for your own mock data generation.
- Add `AuthMiddleware` to the `GET /api/v1/me` route in `main.go`.
- Validate with `curl` to ensure `401 Unauthorized` without a token, and `200 OK` with a valid token.

## Definition of Done
- `POST /api/v1/auth/login` issues valid JWTs.
- `internal/middleware/auth.go` protects routes effectively.
- Role/Tenancy guards allow restriction logic for upcoming Tenant Dashboard APIs.
- Update `MASTER_ROADMAP.md` tracking once complete.
