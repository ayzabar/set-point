# Future Roadmap

> **Last Updated:** 2026-04-23  
> **Priority Scale:** P0 (Ship-blocker) · P1 (Must-have for launch) · P2 (Post-launch) · P3 (Nice-to-have)

---

## 1. Feature Roadmap

### Phase 1 — Production Readiness (P0)

These items must be completed before any public deployment.

| # | Feature | Effort | Description |
|---|---|---|---|
| R-01 | **Webhook Idempotency** | 2h | Track processed `payment_intent.id`s in a Redis set or Postgres table. Skip duplicate webhook deliveries. Prevents double-booking on Stripe retries. |
| R-02 | **Replace Redis `KEYS` with `SCAN`** | 1h | Replace `rdb.Keys(ctx, lockPattern)` in `GetAvailability` with a cursor-based `SCAN` or maintain a Redis Set of active locks per court/date. |
| R-03 | **Backend Input Validation** | 4h | Validate `date` is future, `start_time` matches `HH:MM` format, hour is within 08:00–22:00, and all UUIDs are valid before processing. |
| R-04 | **Secure Role Registration** | 2h | Remove ability to self-assign `TENANT`/`ADMIN` roles via `/auth/register`. Implement invitation-based tenant registration or admin-only role assignment. |
| R-05 | **Rate Limiting** | 2h | Add rate limiting middleware (e.g., `go-chi/httprate`) on `/auth/login` (5/min), `/auth/register` (3/min), and `/bookings/lock` (10/min). |
| R-06 | **Environment Validation** | 1h | Fail-fast on startup if critical env vars (`JWT_SECRET`, `STRIPE_SECRET_KEY`, `DATABASE_URL`) are missing or set to defaults in production mode. |
| R-07 | **Error Boundary** | 1h | Add React Error Boundary component wrapping `<App>` to catch and display runtime errors gracefully. |
| R-08 | **Protect Checkout Route** | 30m | Wrap `/checkout` and `/booking-confirmed` in `<ProtectedRoute>`. |
| R-09 | **404 Page** | 1h | Add a catch-all route with a branded 404 page. |
| R-10 | **Dockerfile + Docker Compose** | 3h | Multi-stage Dockerfile for the Go backend. Update `docker-compose.yml` to include API, Postgres, and Redis. |

### Phase 2 — Core Features for Launch (P1)

| # | Feature | Effort | Description |
|---|---|---|---|
| R-11 | **Booking Cancellation & Refunds** | 8h | New `CANCELLED` booking status. `POST /bookings/{id}/cancel` endpoint. Stripe refund integration. Cancellation policy (e.g., free cancellation 24h before). |
| R-12 | **SMS Authentication (OTP)** | 12h | Replace or supplement email/password login with SMS-based OTP via Twilio or Vonage. Phone number is already collected during registration. Flow: enter phone → receive 6-digit code → verify → issue JWT. |
| R-13 | **Geo-Location Sorting** | 4h | Integrate the existing `useGeolocation` hook with search results. Sort tenants by Haversine distance from user's position. Add a "Near Me" toggle/button on the search page. Backend: add `?lat=&lng=&radius=` query params to `GET /tenants`. |
| R-14 | **Real Gallery Images** | 4h | Replace hardcoded `GalleryBento` images with dynamic images from S3. Add `tenant_images` table or use the existing upload endpoint to associate multiple images per tenant. |
| R-15 | **Tenant Onboarding Flow** | 8h | Multi-step wizard for new club owners: create tenant → upload images → add courts → set pricing. Replace the current "register as TENANT" raw API call. |
| R-16 | **Email Notifications** | 6h | Transactional emails via SendGrid/Resend: booking confirmation, booking reminder (1h before), cancellation confirmation, welcome email. |
| R-17 | **Mobile Navigation** | 2h | Add hamburger menu for mobile viewport. Currently, nav links are hidden on mobile. |
| R-18 | **Skeleton Loading States** | 3h | Replace "Loading..." text with shimmer skeleton UI on ClubDetail, SearchResults, and Dashboard pages. |

### Phase 3 — Growth Features (P2)

| # | Feature | Effort | Description |
|---|---|---|---|
| R-19 | **Admin Analytics Dashboard** | 16h | Platform-wide analytics for `ADMIN` role: total revenue, total users, top-performing clubs, booking trends (daily/weekly/monthly), geographic heatmaps. Use chart library (Recharts/Chart.js). |
| R-20 | **Stripe Webhook Event Expansion** | 4h | Handle additional Stripe events: `payment_intent.payment_failed` (release lock + notify user), `charge.refunded` (update booking status), `charge.dispute.created` (flag booking). |
| R-21 | **Dynamic Pricing Engine** | 12h | Per-tenant pricing rules: peak hours (weekday evenings, weekends) → multiplier. Off-peak discounts. The `base_hourly_price` becomes the floor; actual price is computed based on time slot demand. |
| R-22 | **Multi-Slot Bookings** | 6h | Allow booking consecutive hours (e.g., 14:00–16:00). Lock all slots atomically. Single PaymentIntent for the total. |
| R-23 | **Club Opening Hours Configuration** | 4h | Replace hardcoded `dayStartHour=8, dayEndHour=22` with per-tenant configurable operating hours. New `operating_hours` JSON column or separate table. |
| R-24 | **Review Moderation** | 4h | Allow tenant owners to flag inappropriate reviews. Admin can approve/reject. Add `status` column to reviews table (`VISIBLE`, `FLAGGED`, `HIDDEN`). |
| R-25 | **Favorite Clubs** | 3h | Users can save clubs to favorites. New `favorites` table. Heart icon on ClubCard and SearchResultCard. Favorites page on Profile. |
| R-26 | **Search Autocomplete** | 4h | Debounced city/club name search with dropdown suggestions. Backend: add `GET /tenants/search?q=` with `ILIKE` or full-text search. |
| R-27 | **Recurring Bookings** | 8h | "Book every Tuesday at 18:00" — recurring booking creation. Backend generates bookings for N weeks ahead. Conflict detection across all slots. |
| R-28 | **Multi-Language (i18n)** | 8h | Turkish + English support. Use `react-i18next` for frontend. Backend error messages should return error codes, not human strings. |

### Phase 4 — Scalability & Polish (P3)

| # | Feature | Effort | Description |
|---|---|---|---|
| R-29 | **Structured Logging** | 2h | Replace `log.Printf` with `slog` (stdlib) or `zerolog`. JSON log output for log aggregation (Grafana Loki, Datadog). |
| R-30 | **OpenTelemetry Tracing** | 6h | Distributed tracing across API → Redis → Postgres → Stripe. Trace booking flow end-to-end. Export to Jaeger or Grafana Tempo. |
| R-31 | **Database Connection Pooling Tuning** | 2h | Configure `pgxpool` max connections, min connections, health check period. Currently uses defaults. |
| R-32 | **CDN for Static Assets** | 2h | Serve S3 images through Cloudflare CDN or AWS CloudFront. Set appropriate cache headers. |
| R-33 | **PWA Support** | 4h | Service worker, Web App Manifest, offline fallback page. "Add to Home Screen" on mobile. |
| R-34 | **E2E Test Suite** | 16h | Playwright tests for critical flows: register → login → search → book → pay → confirm → review. |
| R-35 | **API Documentation** | 4h | OpenAPI 3.0 spec auto-generated from handler annotations. Swagger UI at `/docs`. |

### Post-Audit Follow-ups (From Known Issues Resolution)

| # | Feature | Effort | Description |
|---|---|---|---|
| R-36 | **Frontend Pagination UI** | 3h | Build "Load More" or page jumper UI components for search results and dashboard. Backend pagination envelope `{items, meta}` is already wired. |
| R-37 | **Durable Payment Refunds** | 2h | Store `stripe_payment_intent_id` persistently in the `bookings` table instead of Redis to ensure refunds survive Redis evictions/restarts. |
| R-38 | **Tenant Profile Editing** | 3h | Add an edit form in the Tenant Dashboard allowing club owners to update their `description` and `phone` fields. |
| R-39 | **Bundle Size Optimization** | 2h | Route-split the auth modals or swap to `zod` mini build to reduce the main chunk size (currently ~691 kB due to full zod schema kernel). |
| R-40 | **Dedicated `/stats` Endpoint** | 2h | Create a fast, aggregated `/stats` endpoint for the landing page to replace the current `GET /tenants?limit=1000` workaround when the platform scales past 200 clubs. |

### Phase 6 — Post-Audit Execution Plan

Based on the Post-Audit Follow-ups, here is the recommended execution order for the next development sprint:

1. **Step 1: Tenant Profile Editing (R-38)**
   * *Why first?* We just wired up `description` and `phone` through the backend API in the bug bash (BUG-3). Building the UI for tenant owners to actually set this data is the immediate logical next step to make the feature fully usable.
2. **Step 2: Frontend Pagination UI (R-36)**
   * *Why second?* The backend already returns `{items, meta}`. Currently, the frontend only shows the first page (limit=50). Adding "Load More" or pagination controls ensures users can discover all courts as the platform grows.
3. **Step 3: Dedicated `/stats` Endpoint (R-40)**
   * *Why third?* Replaces the inefficient `GET /tenants?limit=1000` call on the landing page, improving initial load times and reducing DB strain.
4. **Step 4: Durable Payment Refunds (R-37)**
   * *Why fourth?* A critical reliability fix for Stripe payments, ensuring we can process refunds even if Redis is flushed.
5. **Step 5: Bundle Size Optimization (R-39)**
   * *Why fifth?* A performance polish step (route-splitting / lazy-loading) best done after the new UI components (like the profile editor) are built.

---

## 2. Scalability Recommendations

### Database Layer

```mermaid
graph TB
    subgraph Current["Current State"]
        APP1[Go API] --> PG[(Single PostgreSQL)]
    end

    subgraph Phase1["Phase 1: Read Replicas"]
        APP2[Go API] --> PG_W[(Primary — Writes)]
        APP2 --> PG_R1[(Read Replica 1)]
        APP2 --> PG_R2[(Read Replica 2)]
    end

    subgraph Phase2["Phase 2: Partitioning"]
        APP3[Go API] --> PG_P1[(Bookings — Partitioned by month)]
        APP3 --> PG_P2[(Tenants — Unpartitioned)]
    end
```

| Growth Stage | Strategy | When to Implement |
|---|---|---|
| **1K+ tenants** | Add `EXPLAIN ANALYZE` monitoring. Create composite indexes on `(tenant_id, start_time)` for bookings. | Pre-launch |
| **10K+ daily bookings** | PostgreSQL read replicas for `GET` endpoints. Route writes to primary. | Month 3-6 |
| **100K+ bookings total** | Partition `bookings` table by month using PostgreSQL native partitioning. Archive old partitions. | Month 6-12 |
| **1M+ bookings** | Consider moving availability queries to a materialized view or Redis-cached grid. Evaluate CockroachDB for horizontal scaling. | Year 1+ |

### Redis Layer

| Growth Stage | Strategy |
|---|---|
| **Current** | Single Redis instance is sufficient for lock management |
| **10K+ concurrent users** | Redis Sentinel for high availability |
| **100K+ concurrent users** | Redis Cluster with hash-tag-based sharding on court ID |
| **Lock key management** | Migrate from `KEYS` scan to per-court Redis Sets: `SADD court:{id}:locks:{date} "HH:MM"` |

### Application Layer

| Growth Stage | Strategy |
|---|---|
| **Current** | Single Go binary is sufficient |
| **High traffic** | Horizontal scaling behind a load balancer (nginx/Envoy). Go's goroutine model handles concurrency well. |
| **Multi-region** | Deploy to multiple regions with GeoDNS. Each region gets its own PostgreSQL and Redis. Cross-region sync via logical replication. |

---

## 3. Architecture Evolution

### Near-Term (3 months)

```mermaid
graph TB
    LB[Load Balancer<br/>nginx / Caddy] --> API1[Go API Instance 1]
    LB --> API2[Go API Instance 2]
    API1 --> PG[(PostgreSQL Primary)]
    API2 --> PG
    API1 --> REDIS[(Redis Sentinel)]
    API2 --> REDIS
    API1 --> S3[(S3 / R2)]
    API2 --> S3
    CDN[Cloudflare CDN] --> S3
    STRIPE[Stripe] -->|Webhooks| LB
    VITE[Vite SPA<br/>on CDN/Vercel] --> LB
```

### Long-Term (12+ months)

```mermaid
graph TB
    subgraph Edge["Edge Layer"]
        CDN[Cloudflare CDN]
        VERCEL[Vercel — SPA Hosting]
    end

    subgraph API_Layer["API Layer"]
        GW[API Gateway<br/>Rate Limiting · Auth]
        API1[Booking Service]
        API2[Search Service]
        API3[Auth Service]
        API4[Notification Service]
    end

    subgraph Data["Data Layer"]
        PG_W[(PostgreSQL Primary)]
        PG_R[(PostgreSQL Replicas)]
        REDIS[(Redis Cluster)]
        MQ[Message Queue<br/>for async notifications]
        S3[(S3 Object Storage)]
    end

    Edge --> GW
    GW --> API1
    GW --> API2
    GW --> API3
    GW --> API4
    API1 --> PG_W
    API1 --> REDIS
    API2 --> PG_R
    API3 --> PG_W
    API4 --> MQ
    MQ --> TWILIO[Twilio SMS]
    MQ --> SENDGRID[SendGrid Email]
```

---

## 4. Priority Matrix

```mermaid
quadrantChart
    title Feature Priority vs Effort
    x-axis Low Effort --> High Effort
    y-axis Low Impact --> High Impact

    quadrant-1 "Do First"
    quadrant-2 "Plan & Schedule"
    quadrant-3 "Deprioritize"
    quadrant-4 "Quick Wins"

    "Webhook Idempotency": [0.15, 0.95]
    "Replace KEYS with SCAN": [0.10, 0.90]
    "Input Validation": [0.30, 0.85]
    "Rate Limiting": [0.15, 0.80]
    "Secure Role Registration": [0.15, 0.85]
    "Error Boundary": [0.08, 0.70]
    "404 Page": [0.08, 0.50]
    "SMS Auth (OTP)": [0.65, 0.85]
    "Booking Cancellation": [0.55, 0.90]
    "Geo-Location Sorting": [0.30, 0.60]
    "Admin Analytics": [0.80, 0.70]
    "Dynamic Pricing": [0.70, 0.65]
    "Recurring Bookings": [0.55, 0.50]
    "E2E Tests": [0.80, 0.75]
    "PWA Support": [0.35, 0.30]
    "i18n": [0.55, 0.40]
    "Skeleton Loading": [0.20, 0.45]
    "Mobile Nav": [0.15, 0.55]
    "Dockerfile": [0.20, 0.75]
```
