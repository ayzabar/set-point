# SETPOINT SAAS - MASTER ROADMAP

This document outlines the end-to-end execution plan for the SetPoint project. We divide the frontend migration into logical phases. Claude must follow the detailed task files associated with each phase.

## Phase 1: Core Navigation & Landing
- [x] **Task 01:** Landing Page React Migration (`ui_raw_html/landing_search`)

## Phase 2: Search & Filtering
- [x] **Task 02:** Search Results Page (`ui_raw_html/search_results_ankara`)
  - Construct the search sidebar, filtering mechanisms, result cards, and the interactive map placeholder.

## Phase 3: Booking Engine & Detail Page
- [x] **Task 03:** Club Detail & Booking Selection (`ui_raw_html/club_detail_booking`)
  - Build the Club profile, photo gallery, facilities, and the crucial Booking Sidebar (Date, Court, and Time Slot selection states).

## Phase 4: Checkout & Confirmation
- [x] **Task 04:** Checkout & Payment Page (`ui_raw_html/checkout_payment`)
  - Build the secure checkout UI, payment form, and order summary.
- [x] **Task 05:** Booking Confirmed Page (`ui_raw_html/booking_confirmed`)
  - Build the success state and receipt view.

## Phase 5: Club Owner Dashboard
- [x] **Task 06:** Tenant Dashboard (`ui_raw_html/club_owner_dashboard`)
  - Migrate the complex admin view, court schedule tables, and revenue metrics.

## Phase 6: Frontend API Integration & Routing
- [x] **Task 15:** Axios & React Query Configuration, Login Modal, Zustand Auth.
- [x] **Task 16:** Real Data Wiring (Search, Clubs, Courts read APIs).
- [x] **Task 17:** Booking Flow (Availability Grid & Redis `lock`/`confirm` integration).
- [x] **Task 18:** Tenant Dashboard Connections (`/tenant/stats`, `/tenant/bookings`).

## Phase 12: QA, Audit & Hardening (Final Phase)
- [x] **Task 19:** Database constraints, Panic Recovery, Frontend 401 Interceptors, and Concurrency Stress Testing. (`docs/tasks/19_qa_hardening.md`)

## Phase 13: Production Readiness (Real Payments & Security)
- [x] **Task 20:** Environment & Security Isolation (`docs/tasks/20_env_security.md`)
- [x] **Task 21:** Dynamic DB Pricing (`docs/tasks/21_dynamic_pricing.md`)
- [x] **Task 22:** Stripe Payments & Webhooks (`docs/tasks/22_stripe_webhooks.md`)
- [x] **Task 23:** Amazon S3 Image Uploads (`docs/tasks/23_s3_uploads.md`)

## Phase 7: Backend Initialization & DB Setup
- [x] **Task 10:** Initialize Go, Postgres, Redis, and sqlc. (`docs/tasks/10_backend_init.md`)

## Phase 8: Core REST APIs
- [x] **Task 11:** Clubs, Courts, and Search Endpoints.

## Phase 9: Authentication & Tenancy
- [x] **Task 12:** JWT Auth, Middlewares.

## Phase 10: The Booking Engine
- [x] **Task 13:** Redis Locks, Availability checking, and Checkout endpoint.

## Phase 11: Tenant Dashboard APIs
- [x] **Task 14:** Revenue aggregations and court management.

> Note: For deep technical context on the Go architecture, always refer to [docs/BACKEND_ROADMAP.md](BACKEND_ROADMAP.md).
