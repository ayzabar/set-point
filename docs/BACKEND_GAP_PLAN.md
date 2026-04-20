# Backend Gap Analysis & Implementation Plan

This document maps every frontend API hook to its backend status and provides the implementation plan to close all gaps.

---

## Current State: Frontend ↔ Backend Endpoint Matrix

### ✅ Implemented (13 routes exist in `main.go`)

| Frontend Hook | Method | Path | Backend Handler |
|---|---|---|---|
| `useSearchTenants` | GET | `/tenants` | `tenantHandler.List` |
| `useFeaturedClubs` | GET | `/tenants` | (same) |
| `useTenantInfo` | GET | `/tenants/:id` | `tenantHandler.GetByID` |
| `useTenantCourts` | GET | `/tenants/:id/courts` | `courtHandler.ListByTenant` |
| `useCourtAvailability` | GET | `/courts/:id/availability` | `bookingHandler.Availability` |
| `useSignup` | POST | `/auth/register` | `authHandler.Register` |
| — (login modal) | POST | `/auth/login` | `authHandler.Login` |
| `useProfile` (GET) | GET | `/me` | `authHandler.Me` |
| `useLockSlot` | POST | `/bookings/lock` | `bookingHandler.Lock` |
| `useTenantStats` | GET | `/tenant/stats` | `dashboardHandler.Stats` |
| `useTenantBookings` | GET | `/tenant/bookings` | `dashboardHandler.Bookings` |
| `useBlockCourt` | POST | `/tenant/courts/:id/block` | `dashboardHandler.BlockCourt` |
| `useUploadClubImage` | POST | `/tenant/upload` | `uploadHandler.UploadImage` |

### ~~❌ Missing~~ ✅ Now Implemented (8 endpoints — all 404s resolved)

| # | Frontend Hook | Method | Path | Status |
|---|---|---|---|---|
| 1 | `useOwnCourts` | GET | `/tenant/courts` | ✅ Done |
| 2 | `useAddCourt` | POST | `/tenant/courts` | ✅ Done |
| 3 | `useUpdateCourt` | PUT | `/tenant/courts/:id` | ✅ Done |
| 4 | `useUpdateProfile` | PUT | `/me` | ✅ Done |
| 5 | `useUploadAvatar` | POST | `/me/avatar` | ✅ Done |
| 6 | `useClubReviews` | GET | `/tenants/:id/reviews` | ✅ Done |
| 7 | `useUserBookings` | GET | `/bookings/me` | ✅ Done |
| 8 | `useSubmitReview` | POST | `/bookings/:id/reviews` | ✅ Done |

---

## Database Schema Gaps

The current schema has **no `reviews` table**. We need a new migration:

```sql
-- 004_add_reviews.up.sql
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX idx_reviews_booking ON reviews(booking_id);
CREATE INDEX idx_reviews_tenant ON reviews(tenant_id);
```

The `users` table also lacks an `avatar_url` column (needed for `useUploadAvatar`):

```sql
-- 005_add_user_avatar.up.sql
ALTER TABLE users ADD COLUMN avatar_url TEXT NOT NULL DEFAULT '';
```

---

## Implementation Plan (4 Phases)

### ✅ Phase 1: Court Management CRUD (HIGH — Tenant Dashboard depends on this)

**SQL Queries** — `db/queries/courts.sql` (append):
- `ListCourtsByTenantUUID` — same as `ListCourtsByTenant` (already exists, reuse it)
- `CreateCourt` — INSERT with name, surface_type, is_indoor, base_hourly_price, tenant_id
- `UpdateCourt` — UPDATE by id with ownership check

**Service** — `internal/service/court_service.go`:
- `ListByTenantID(ctx, tenantIDstring)` — parse UUID, call query
- `Create(ctx, tenantID, name, surfaceType, isIndoor, price)` — validate, INSERT
- `Update(ctx, tenantID, courtID, name, surfaceType, isIndoor, price)` — ownership check, UPDATE

**Handler** — `internal/api/court_handler.go`:
- `ListOwn(w, r)` — GET `/tenant/courts` — read claims.TenantID, call ListByTenant
- `Create(w, r)` — POST `/tenant/courts` — decode JSON body, call Create
- `Update(w, r)` — PUT `/tenant/courts/:id` — decode JSON body, call Update

**Router** — add to tenant-protected group in `main.go`:
```go
r.Get("/tenant/courts", courtHandler.ListOwn)
r.Post("/tenant/courts", courtHandler.Create)
r.Put("/tenant/courts/{courtID}", courtHandler.Update)
```

---

### ✅ Phase 2: Reviews System (MEDIUM — Reviews tab on club detail + profile)

**Migration** — `004_add_reviews.up.sql` (as above)

**SQL Queries** — `db/queries/reviews.sql` (new file):
- `ListReviewsByTenant` — SELECT reviews with user name, ordered by created_at DESC
- `CreateReview` — INSERT with booking_id, user_id, tenant_id, rating, comment
- `HasUserReviewedBooking` — SELECT EXISTS for duplicate check

**SQL Queries** — `db/queries/bookings.sql` (append):
- `GetUserBookings` — SELECT bookings joined with court name, tenant name for a given user_id

**Service** — `internal/service/review_service.go` (new):
- `ListByTenant(ctx, tenantID)` — fetch reviews for a club
- `Create(ctx, userID, bookingID, rating, comment)` — validate booking ownership, check not already reviewed, insert review
- `GetUserBookings(ctx, userID)` — fetch user's past bookings with `has_reviewed` flag

**Handler** — `internal/api/review_handler.go` (new):
- `ListByTenant(w, r)` — GET `/tenants/:id/reviews`
- `Create(w, r)` — POST `/bookings/:id/reviews`
- `UserBookings(w, r)` — GET `/bookings/me`

**Router**:
```go
// Public
r.Get("/tenants/{tenantID}/reviews", reviewHandler.ListByTenant)

// Protected (user)
r.Get("/bookings/me", reviewHandler.UserBookings)
r.Post("/bookings/{bookingID}/reviews", reviewHandler.Create)
```

---

### ✅ Phase 3: Profile Management (MEDIUM)

**Migration** — `005_add_user_avatar.up.sql` (as above)

**SQL Queries** — `db/queries/users.sql` (append):
- `UpdateUser` — UPDATE name, email, password_hash WHERE id
- `UpdateUserAvatar` — UPDATE avatar_url WHERE id

**Service** — `internal/service/auth_service.go` (extend):
- `GetProfile(ctx, userID)` — fetch full user record and return sanitized response
- `UpdateProfile(ctx, userID, name, email, password?)` — optional password rehash
- `UpdateAvatar(ctx, userID, avatarURL)` — update avatar_url

**Handler** — `internal/api/auth_handler.go` (extend `Me`):
- Enhance `Me` to return full profile (name, email, phone, role, avatar_url)
- `UpdateMe(w, r)` — PUT `/me`
- `UploadAvatar(w, r)` — POST `/me/avatar` — reuse upload service then call UpdateAvatar

**Router**:
```go
// In the protected group
r.Put("/me", authHandler.UpdateMe)
r.Post("/me/avatar", authHandler.UploadAvatar)
```

---

### ✅ Phase 4: Tenant Rating Recalculation

When a new review is submitted, recalculate the tenant's average rating and update it:

**SQL** — `db/queries/tenants.sql` (append):
- `RecalcTenantRating` — UPDATE tenants SET rating = (SELECT AVG(rating) FROM reviews WHERE tenant_id = $1) WHERE id = $1

This gets called inside `review_service.Create()` after inserting a review.

---

## Execution Order

```
Phase 1 → Phase 2 → Phase 3 → Phase 4
  │           │          │         │
  │           │          │         └─ Automatic rating update trigger
  │           │          └─ PUT /me, POST /me/avatar
  │           └─ reviews table, GET reviews, POST review, GET /bookings/me
  └─ GET/POST/PUT /tenant/courts
```

## Verification Plan

After each phase:
1. `go build ./cmd/api/` — must compile without errors
2. Manual cURL tests against each new endpoint
3. Remove the mock fallback in the corresponding frontend hook and verify the UI works with real data
