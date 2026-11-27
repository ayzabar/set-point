# SetPoint

**Online court booking for tennis clubs in Turkey: real-time availability, payment-secured reservations, and a dashboard for club owners.**

I'm a licensed tennis umpire. Around clubs, I kept seeing the same problem: bookings run over phone calls and WhatsApp messages, slots get double-booked, and payments are reconciled by hand. SetPoint is my attempt to fix that.

> **Status:** pre-production. The core booking flow works end to end locally. Active development is paused, and an MVP sprint (cleanup, automated tests, deployment) is planned next.

---

## What it does

- **Players** search clubs by city, surface, and price, see a live availability grid, lock a slot, and pay with Stripe.
- **Club owners (tenants)** manage courts, pricing, and operating hours, block slots for maintenance, see revenue and booking stats, and read reviews.
- **No double bookings.** Two people can't hold or pay for the same court at the same time (see below).

## The core problem: preventing double bookings

Booking happens in two phases, and each phase has its own guard:

1. **Hold (Redis).** `POST /bookings/lock` runs an atomic `SET NX` on `booking:lock:{court}:{date}:{time}` with a 10-minute TTL. The first request wins. Everyone else gets `409 Conflict`. If the user abandons checkout, the TTL frees the slot.
2. **Confirm (PostgreSQL).** Stripe's `payment_intent.succeeded` webhook (signature-verified and idempotent) writes the booking inside a transaction. A **partial unique index** on active bookings is the final guarantee: even if the Redis layer were bypassed, the database refuses a second confirmed booking for the same slot.

The availability grid merges confirmed/maintenance rows from Postgres with active holds from Redis (scanned with a cursor rather than `KEYS`).

`backend/cmd/stress` fires 50 concurrent lock requests at the same slot to check that exactly one succeeds.

```
Browser ──► Go API (chi) ──► Redis      (slot holds, TTL)
                │       └──► PostgreSQL (bookings, tenants, courts, reviews)
                ├──► Stripe  (PaymentIntent + webhook)
                └──► S3 / R2 (images, content-addressed)
```

## Stack

| Layer | Choice | Why |
|---|---|---|
| API | Go, chi | stdlib-compatible, composable middleware |
| Data | PostgreSQL + sqlc + golang-migrate | raw SQL with type-safe generated Go, versioned migrations |
| Holds | Redis | atomic `SET NX` with TTL |
| Payments | Stripe PaymentIntents + webhooks | SCA-ready, webhook-driven confirmation |
| Storage | S3-compatible (AWS S3 / Cloudflare R2) | per-tenant scoped uploads |
| Frontend | React 19, TypeScript, Vite, Tailwind, TanStack Query, Zustand, React Hook Form + Zod | |

Also included: JWT auth with role-based access, per-IP rate limiting on auth endpoints, request timeouts, input validation, structured logging, and a health check that covers Postgres and Redis.

## Running locally

```bash
# backend
cd backend
docker compose up -d          # postgres + redis
make migrateup                # requires golang-migrate
make seed
make run                      # API on :8080

# frontend (repo root)
pnpm install
pnpm dev
```

The backend reads its config from environment variables (`JWT_SECRET`, Stripe keys, S3 settings). See `backend/internal/config/config.go`.

## Docs

- [Project overview](docs/00_PROJECT_OVERVIEW.md)
- [Backend architecture](docs/02_BACKEND_ARCHITECTURE.md): lock engine, data model, API
- [Frontend architecture](docs/01_FRONTEND_ARCHITECTURE.md)
- [Known issues and audit](docs/03_KNOWN_ISSUES_AND_BUGS.md)
- [Roadmap](docs/04_FUTURE_ROADMAP.md)

## Next

- Automated tests for the booking/lock path, and CI
- Refactor the frontend hooks and state
- Deploy a demo instance and pilot it with a local club
