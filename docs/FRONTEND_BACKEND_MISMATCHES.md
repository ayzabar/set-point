# Frontend-Backend Mismatches

> **Due: 2026-04-21**
>
> These are field-level and shape-level mismatches between what the frontend sends/expects
> and what the backend actually accepts/returns. The backend compiles and all routes are wired,
> but the data flowing between the two sides will break at runtime for the issues below.

---

## HIGH Priority

### 1. `phone` field missing from entire backend

**Problem:** The frontend collects and displays a phone number on both signup and profile pages, but the `users` table has no `phone` column and no backend code handles it.

**Frontend references:**
- `src/api/hooks.ts:488` — `SignupPayload` sends `phone`
- `src/api/hooks.ts:512` — `UserProfile` expects `phone: string`
- `src/api/hooks.ts:534` — `UpdateProfilePayload` sends `phone`
- `src/components/SignupModal.tsx:31` — sends `{ name, email, phone, password }`
- `src/pages/Profile.tsx:81-84` — sends `phone` in update payload
- `src/pages/Profile.tsx:278` — renders phone input field

**Backend state:**
- `users` table (`db/migrations/001_init_schema.up.sql:22-30`) — no `phone` column
- `Register` handler (`internal/api/auth_handler.go`) — reads `{name, email, password, role}`, ignores `phone`
- `UpdateMe` handler (`internal/api/auth_handler.go`) — reads `{name, email, password}`, ignores `phone`
- `ProfileResult` (`internal/service/auth_service.go:98-105`) — returns `{id, name, email, role, tenant_id, avatar_url}`, no `phone`

**Fix:**
1. New migration `006_add_user_phone.up.sql`:
   ```sql
   ALTER TABLE users ADD COLUMN phone TEXT NOT NULL DEFAULT '';
   ```
2. Add `phone` to `CreateUser`, `UpdateUser`, `GetUserByID` queries (or just ensure the column is in `SELECT *`)
3. Run `sqlc generate`
4. Update `RegisterRequest` in `auth_handler.go` to include `Phone string`
5. Pass `phone` through `Register()` in `auth_service.go` (requires updating `CreateUserParams`)
6. Add `Phone` to `ProfileResult` with JSON tag `"phone"`
7. Update `UpdateProfileRequest` and `UpdateUser` query to include `phone`

---

### 2. `UserBooking.id` vs backend `bookingId` — JSON key mismatch

**Problem:** The frontend type uses `id` as the booking identifier, but the backend serializes it as `bookingId`. When the frontend tries to submit a review using `booking.id`, it will be `undefined`.

**Frontend references:**
- `src/types/index.ts:55` — `UserBooking` has `id: string`
- `src/pages/Profile/ReviewModal.tsx:74` — sends `{ bookingId: booking.id, ... }` — `booking.id` will be `undefined`

**Backend state:**
- `internal/service/review_service.go:28` — `UserBookingRow.BookingID` has JSON tag `"bookingId"`

**Fix (pick one):**

Option A — change the backend JSON tag to `"id"`:
```go
// internal/service/review_service.go
type UserBookingRow struct {
    BookingID   string  `json:"id"`        // was "bookingId"
    ...
}
```

Option B — change the frontend type to use `bookingId`:
```typescript
// src/types/index.ts
export interface UserBooking {
  bookingId: string;   // was "id"
  ...
}
```
Then update `ReviewModal.tsx:74` to `{ bookingId: booking.bookingId, ... }` and every other reference.

Option A is simpler.

---

### 3. Booking status mapping — backend returns DB enum, frontend expects semantic statuses

**Problem:** The frontend expects `UPCOMING | COMPLETED | CANCELLED` but the backend returns raw DB statuses `CONFIRMED | PENDING | MAINTENANCE | AVAILABLE`. The profile page splits bookings using `status === 'UPCOMING'` — this condition will never be true with real data, so the "upcoming" tab will always be empty.

**Frontend references:**
- `src/types/index.ts:62` — `status: 'UPCOMING' | 'COMPLETED' | 'CANCELLED'`
- `src/pages/Profile.tsx:112` — `if (b.status === 'UPCOMING') up.push(b)`
- `src/pages/Profile/BookingHistoryCard.tsx:25` — `booking.status === 'COMPLETED' && !booking.hasReviewed`

**Backend state:**
- `internal/service/review_service.go:31` — `Status: string(r.Status)` — passes through raw `CONFIRMED`/`PENDING`/etc.
- DB enum (`db/migrations/001_init_schema.up.sql:6`): `'AVAILABLE', 'PENDING', 'CONFIRMED', 'MAINTENANCE'`

**Fix:** Map statuses in `review_service.go` `GetUserBookings()` based on time + DB status:
```go
func mapUserBookingStatus(dbStatus string, startTime time.Time) string {
    now := time.Now().UTC()
    switch repository.BookingStatus(dbStatus) {
    case repository.BookingStatusCONFIRMED:
        if startTime.After(now) {
            return "UPCOMING"
        }
        return "COMPLETED"
    case repository.BookingStatusPENDING:
        return "UPCOMING"
    default:
        return "CANCELLED"
    }
}
```
Then use it when building `UserBookingRow`:
```go
Status: mapUserBookingStatus(string(r.Status), r.StartTime.Time),
```

---

## MEDIUM Priority

### 4. `/me` response shape changed — may break other consumers

**Problem:** The old `Me` handler returned `{user_id, role, tenant_id}`. The new implementation returns `{id, name, email, role, tenant_id, avatar_url}`. The key `user_id` was renamed to `id`.

**Risk:** If any frontend code other than the `useProfile` hook reads `/me` and expects `user_id`, it will get `undefined`.

**Current assessment:** The auth store (`src/store/useAuthStore.ts`) decodes the JWT directly via `jwtDecode()` in `LoginModal.tsx` and does not call `/me`, so this is likely safe. But verify by searching for `user_id` usage in the frontend that originates from an API call rather than the JWT.

**Action:** Grep for `user_id` in the frontend and confirm nothing depends on the old `/me` shape. If something does, add `user_id` as an alias in `ProfileResult` or update the consumer.

---

### 5. Mock data fallbacks mask real backend errors

**Problem:** Every frontend hook wraps API calls in `try/catch` and returns mock data on failure. This means:
- If the backend returns a 500, the user sees stale mock data instead of an error
- If response shapes are wrong (e.g., issues #2 and #3 above), the catch swallows the TypeError and returns mocks
- Debugging production issues becomes very difficult

**Frontend references:** Every hook in `src/api/hooks.ts` — 17 hooks total, all with `catch { return MOCK_... }` patterns.

**Fix:** Once the backend is stable and the mismatches above are fixed, remove the try/catch fallbacks:
```typescript
// Before
queryFn: async () => {
  try {
    const { data } = await client.get('/me');
    return data;
  } catch {
    return MOCK_PROFILE;
  }
},

// After
queryFn: async () => {
  const { data } = await client.get('/me');
  return data;
},
```

Do this incrementally per-hook as each endpoint is verified working.

---

### 6. Signup sends `phone`, backend reads `role` — silent mismatch

**Problem:** Closely related to issue #1. The frontend `SignupPayload` sends `{name, email, phone, password}`. The backend `registerRequest` reads `{name, email, password, role}`. The `phone` is silently dropped, and `role` defaults to `USER` since the frontend never sends it.

**Frontend:** `src/api/hooks.ts:486-489`, `src/components/SignupModal.tsx:31`
**Backend:** `internal/api/auth_handler.go:28-32`

**Fix:** Resolved as part of issue #1. After adding `phone` to the backend, also add `Phone` field to `registerRequest` and pass it to `CreateUser`.

---

## LOW Priority

### 7. `Review.userAvatar` not returned by backend

**Problem:** The frontend `Review` type expects `userAvatar: string` but the backend `ReviewRow` only returns `{id, rating, comment, createdAt, userName}`.

**Frontend references:**
- `src/types/index.ts:48` — `userAvatar: string`
- `src/pages/ClubDetail/ClubReviews.tsx:53-55` — conditionally renders avatar image

**Backend state:**
- `internal/service/review_service.go:20-25` — `ReviewRow` has no avatar field
- `db/queries/reviews.sql` — `ListReviewsByTenant` joins `users` but only selects `u.name`

**Impact:** Low because the frontend already handles the empty case (shows initials fallback). But real avatars will never display in reviews.

**Fix:**
1. Update `ListReviewsByTenant` query to also select `u.avatar_url`:
   ```sql
   SELECT r.id, r.rating, r.comment, r.created_at, u.name AS user_name, u.avatar_url AS user_avatar
   ```
2. Run `sqlc generate`
3. Add `UserAvatar string \`json:"userAvatar"\`` to `ReviewRow`
4. Map it in the service: `UserAvatar: r.UserAvatar`

Note: Depends on migration `005_add_user_avatar` being applied first.

---

### 8. Tenant optional fields (`latitude`, `longitude`, `surfaceType`, `minHourlyPrice`)

**Problem:** The frontend `Tenant` type has optional fields that the backend never returns. These are typed as `?` so there's no runtime crash, but any feature relying on them will have empty data.

**Frontend references:**
- `src/types/index.ts:17-22` — `latitude?`, `longitude?`, `surfaceType?`, `minHourlyPrice?`

**Backend state:**
- `tenants` table has none of these columns
- `tenantResponse` in `internal/api/tenant_handler.go:13-20` returns `{id, name, address, city, rating, imageUrl}`

**Impact:**
- `latitude/longitude` — The search results map (`src/pages/SearchResults/`) currently uses deterministic jitter to fake positions. Real map integration would need these.
- `surfaceType` — Used for filtering in search. Without it, the filter does nothing on real data.
- `minHourlyPrice` — Used for price range filtering. Same issue.

**Fix (when needed):** These could be computed fields. `surfaceType` and `minHourlyPrice` could be derived from the tenant's courts via a subquery or an extra endpoint. `latitude/longitude` would require a new migration to add geocoordinates to the tenants table.

---

### 9. Duplicate helper functions across service packages

**Problem:** Several utility functions are duplicated across packages:
- `uuidToString()` — in `internal/service/auth_service.go` and `internal/api/json.go`
- `parseUUID()` — in `internal/service/booking_service.go` and `internal/api/json.go`
- `numericToFloat()` — in `internal/service/dashboard_service.go` and `internal/api/json.go`
- `formatTimestamptz()` vs `formatTS()` — in `dashboard_service.go` and `review_service.go` (same logic, different names)

**Impact:** No compilation or runtime issues (package-private functions). But maintenance cost — a bug fix in one copy won't propagate to the others.

**Fix:** Extract into a shared `internal/util` or `pkg/convert` package when refactoring.

---

### 10. No court deletion endpoint

**Problem:** The court management UI (`/admin/courts`) has create and update but no delete. The frontend doesn't currently call a delete endpoint, but a CRUD management page without delete is incomplete.

**Fix (when needed):**
1. Add `DeleteCourt` query: `DELETE FROM courts WHERE id = $1 AND tenant_id = $2`
2. Add service + handler methods
3. Wire `DELETE /tenant/courts/{courtID}` route
4. Add delete button to the frontend `CourtsManagement` page
