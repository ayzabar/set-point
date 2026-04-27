# Known Issues & Technical Debt

> **Audit Date:** 2026-04-23  
> **Severity Scale:** 🔴 Critical · 🟠 High · 🟡 Medium · 🟢 Low

---

## 1. Backend Issues

### 🔴 Critical

| # | Issue | Location | Impact |
|---|---|---|---|
| B-01 | **✅ [RESOLVED] Redis `KEYS` command used in production path** | `booking_service.go:150` | `KEYS booking:lock:*` scans the entire keyspace — O(N) and blocks the Redis event loop. At scale (10k+ active locks), this will cause latency spikes on every availability check. **Must replace with `SCAN` cursor or a Redis Set.** |
| B-02 | **✅ [RESOLVED] No idempotency guard on webhook** | `webhook_handler.go` | If Stripe retries a `payment_intent.succeeded` webhook (which it does), `ConfirmBookingFromWebhook` will attempt to insert a duplicate booking. The unique index on `(court_id, start_time)` will catch it, but the 500 error response may cause Stripe to keep retrying. **Need idempotency key tracking.** |
| B-03 | **✅ [RESOLVED] `splitLockKey` parser is fragile** | `booking_service.go:263-269` | Assumes lock keys have exactly 6 colon-separated segments. If court UUIDs contain unexpected characters or the key format changes, this silently returns empty strings, causing availability to show locked slots as available. |

### 🟠 High

| # | Issue | Location | Impact |
|---|---|---|---|
| B-04 | **✅ [RESOLVED] No input validation on booking times** | `booking_handler.go`, `booking_service.go` | No validation that `start_time` is a valid `HH:MM` format, that `date` is in the future, or that the requested hour falls within operating hours (08:00–22:00). Malformed input could create ghost locks or panic on `Sscanf`. |
| B-05 | **✅ [RESOLVED] JWT secret has a hardcoded fallback** | `config.go:41` | Default value `"setpoint-dev-secret-change-in-prod"` means if `JWT_SECRET` env var is missing in production, the API starts with an insecure secret. **Must fail-fast if not set in production.** |
| B-06 | **✅ [RESOLVED] No rate limiting** | `main.go` | No rate limiting on `/auth/login` or `/auth/register`. Vulnerable to brute-force and credential stuffing attacks. |
| B-07 | **✅ [RESOLVED] Register endpoint is fully public** | `auth_handler.go:70` | Anyone can register as `TENANT` or `ADMIN` by sending `{"role": "ADMIN"}`. There is no invitation flow or admin-only tenant registration. |
| B-08 | **✅ [RESOLVED] No email validation beyond emptiness check** | `auth_handler.go:81` | Only checks `email != ""` — does not validate email format. Invalid emails will be stored. |
| B-09 | **✅ [RESOLVED] Password has no minimum length enforcement** | `auth_handler.go` | Backend accepts any non-empty password. Frontend enforces 6 chars minimum, but backend does not. |
| B-10 | **✅ [RESOLVED] Dashboard stats scoped to current month only** | `dashboard_service.go:48-50` | `GetStats` hardcodes the query to the current calendar month. No date range parameter. Dashboard cannot show historical data. |

### 🟡 Medium

| # | Issue | Location | Impact |
|---|---|---|---|
| B-11 | **✅ [RESOLVED] No pagination on list endpoints** | `tenants.sql`, `dashboard.sql` | `ListTenants` returns ALL tenants. `GetTenantBookings` is capped at 50 but has no offset. At scale, these queries will be slow and transfer excessive data. |
| B-12 | **✅ [RESOLVED] Booking slot is always 1 hour** | `booking_service.go:258-261` | `calculateEndTime` adds exactly 1 hour. No support for 30-minute or 2-hour bookings. |
| B-13 | **✅ [RESOLVED] Operating hours are hardcoded** | `booking_service.go:28-29` | `dayStartHour = 8`, `dayEndHour = 22` are constants. Different clubs cannot have custom operating hours. |
| B-14 | **✅ [RESOLVED] No booking cancellation flow** | Entire codebase | There is no endpoint to cancel a confirmed booking or issue a refund. Once confirmed, a booking exists forever. |
| B-15 | **✅ [RESOLVED] Upload service uses SHA-256 for dedup only** | `upload_service.go` | If two users upload the same image, they share the same S3 key. This is fine for efficiency but means deleting one user's image could affect another's. |
| B-16 | **✅ [RESOLVED] `pkg/` directory is empty** | `backend/pkg/` | Reserved but unused. No shared library code exists. |
| B-17 | **✅ [RESOLVED] No structured logging** | All files | Uses `log.Printf` everywhere. No structured logging library (zerolog, slog). Makes log aggregation and searching difficult. |
| B-18 | **✅ [RESOLVED] No request timeout middleware** | `main.go` | Server has `ReadTimeout: 10s` and `WriteTimeout: 10s`, but no per-handler context deadline. Long DB queries or Redis calls can hang. |

### 🟢 Low

| # | Issue | Location | Impact |
|---|---|---|---|
| B-19 | **✅ [RESOLVED] Health check doesn't verify Redis** | `health.go` | Only pings PostgreSQL, not Redis. A Redis outage would go undetected by health probes. |
| B-20 | **✅ [RESOLVED] Currency is hardcoded to TRY** | `booking_service.go:88` | `stripe.CurrencyTRY` — no multi-currency support. |
| B-21 | **✅ [RESOLVED] Binary files in git** | `backend/api`, `backend/seed`, `backend/stress` | Compiled Go binaries (`api`, `seed`, `stress`) appear to be committed to git. These should be in `.gitignore`. |

---

## 2. Frontend Issues

### 🔴 Critical

| # | Issue | Location | Impact |
|---|---|---|---|
| F-01 | **✅ [RESOLVED] Checkout page has no auth gate** | `App.tsx:20` | `/checkout` is not wrapped in `ProtectedRoute`. While the lock API requires a JWT, a logged-out user who manually navigates to `/checkout` will see a broken page or get a confusing error. |
| F-02 | **✅ [RESOLVED] `/booking-confirmed` has no auth gate** | `App.tsx:21` | Same as above — unprotected route that should require authentication. |

### 🟠 High

| # | Issue | Location | Impact |
|---|---|---|---|
| F-03 | **✅ [RESOLVED] GalleryBento likely uses hardcoded images** | `ClubDetail/GalleryBento.tsx` | The component is imported but club detail pages don't pass dynamic image data. Gallery is likely static/placeholder. |
| F-04 | **✅ [RESOLVED] NoticeBox likely uses hardcoded content** | `ClubDetail/NoticeBox.tsx` | Same as above — probably static placeholder text, not tenant-specific policies. |
| F-05 | **✅ [RESOLVED] No loading states on mutations** | Various | Lock, review submission, court CRUD mutations show no loading spinners or disabled states beyond the button text change. No skeleton screens. |
| F-06 | **✅ [RESOLVED] No error boundary** | `App.tsx` | No React Error Boundary. If any component throws, the entire app crashes with a white screen. |
| F-07 | **✅ [RESOLVED] StatsStrip likely has hardcoded numbers** | `Landing/StatsStrip.tsx` | The "animated statistics bar" is likely displaying static/hardcoded numbers, not real-time platform metrics. |
| F-08 | **✅ [RESOLVED] Nav bar has dead `href="#"` link** | `TopNavBar.tsx:63` | "Find Courts" link has `href="#"` — a dead link. Should navigate to `/search`. |

### 🟡 Medium

| # | Issue | Location | Impact |
|---|---|---|---|
| F-09 | **✅ [RESOLVED] Auth interceptor reads localStorage directly** | `client.ts:10-21` | Instead of using `useAuthStore.getState().token`, the interceptor manually parses localStorage. This creates coupling to the Zustand persist key name `auth-storage` and internal state shape. |
| F-10 | **✅ [RESOLVED] No form validation library** | `LoginModal.tsx`, `SignupModal.tsx` | Manual validation with `useState` for errors. No form library (React Hook Form, Zod) for schema validation. Error messages are ad-hoc strings. |
| F-11 | **✅ [RESOLVED] `useGeolocation` hook is imported but not actively sorting results** | `hooks/useGeolocation.ts` | The hook and `haversineDistance` function exist but are not integrated into the search results sorting. Geolocation permission is requested but the data is unused. |
| F-12 | **✅ [RESOLVED] Tenant `surfaceType` and `minHourlyPrice` marked as optional** | `types/index.ts:20-22` | Comments say "mock-assigned client-side for filtering" — indicates the frontend may still have fallback mock data paths. |
| F-13 | **✅ [RESOLVED] No mobile hamburger menu** | `TopNavBar.tsx` | Desktop nav links are `hidden md:flex`. On mobile, there's no hamburger menu — only the Login/Signup buttons are visible. |
| F-14 | **✅ [RESOLVED] No 404 page** | `App.tsx` | No catch-all route for unmatched URLs. Users hitting invalid paths see a blank page. |
| F-15 | **✅ [RESOLVED] No loading skeleton on ClubDetail** | `ClubDetail.tsx:17-26` | Loading state shows a plain "Loading..." text paragraph. No skeleton UI or shimmer animation. |

### 🟢 Low

| # | Issue | Location | Impact |
|---|---|---|---|
| F-16 | **✅ [RESOLVED] Backwards-compat redirect may be unnecessary** | `App.tsx:46` | `/admin/dashboard → /admin/overview` redirect suggests a recent refactor. Can be removed once old links are cleared. |
| F-17 | **✅ [RESOLVED] No favicon or meta tags in index.html** | `index.html` | Missing SEO meta tags, Open Graph tags, and a proper favicon. |
| F-18 | **✅ [RESOLVED] Console errors on failed geolocation** | `useGeolocation.ts` | If user denies location permission, error state is set but not surfaced to the user. Silent failure. |

---

## 3. Database Issues

### 🟠 High

| # | Issue | Location | Impact |
|---|---|---|---|
| D-01 | **✅ [RESOLVED] No composite unique index on bookings** | Migration 002 | While migration 002 adds a unique index, need to verify it covers `(court_id, start_time)` — duplicate bookings at the DB level are a data integrity risk. |
| D-02 | **✅ [RESOLVED] No `CANCELLED` booking status** | `001_init_schema.up.sql:6` | The `booking_status` enum has `AVAILABLE, PENDING, CONFIRMED, MAINTENANCE` but no `CANCELLED`. Cannot cancel bookings. |
| D-03 | **✅ [RESOLVED] Reviews table has no update/delete** | `reviews.sql` | No SQL queries for editing or deleting reviews. Once posted, reviews are permanent. |

### 🟡 Medium

| # | Issue | Location | Impact |
|---|---|---|---|
| D-04 | **✅ [RESOLVED] No tenant `description` or `phone` columns** | `001_init_schema.up.sql` | Tenants have no way to store a description, contact phone, or opening hours. |
| D-05 | **✅ [RESOLVED] No `updated_at` trigger** | All tables | `updated_at` column exists but is only set via application code (`SET updated_at = now()`). Missing a database trigger means direct SQL edits won't update the timestamp. |
| D-06 | **✅ [RESOLVED] `reviews.comment` allows empty strings** | `004_add_reviews.up.sql:7` | `DEFAULT ''` means reviews can be submitted with no comment text. May want a minimum length. |

---

## 4. Infrastructure / DevOps Issues

| # | Severity | Issue | Impact |
|---|---|---|---|
| I-01 | 🟠 | **✅ [RESOLVED] No Dockerfile** | Backend has no Dockerfile. Cannot containerize for deployment. |
| I-02 | 🟠 | **No CI/CD pipeline** | No GitHub Actions, no automated testing, no deployment automation. |
| I-03 | 🟡 | **No test files** | Zero test files in both frontend and backend. No unit tests, integration tests, or E2E tests. |
| I-04 | 🟡 | **✅ [RESOLVED] `.env` file in git** | Both root `.env` and `backend/.env` may contain secrets. Should be in `.gitignore`. |
| I-05 | 🟢 | **✅ [RESOLVED] `dist/` directory in git** | Build output `dist/` should be in `.gitignore`. |
| I-06 | 🟢 | **✅ [RESOLVED] `ui_raw_html/` directory** | Legacy HTML blueprints from initial design phase. Can be archived or deleted. |

---

## 5. Summary Scorecard

| Category | 🔴 Critical | 🟠 High | 🟡 Medium | 🟢 Low | Total |
|---|---|---|---|---|---|
| Backend | 3 | 7 | 8 | 3 | 21 |
| Frontend | 2 | 6 | 7 | 3 | 18 |
| Database | 0 | 2 | 3 | 0 | 5 |
| Infrastructure | 0 | 2 | 2 | 2 | 6 |
| **Total** | **5** | **17** | **20** | **8** | **50** |
