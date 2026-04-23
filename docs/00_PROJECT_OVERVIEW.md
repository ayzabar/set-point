# SetPoint — Project Overview

> **Last Updated:** 2026-04-23  
> **Status:** Active Development — Pre-Production

---

## 1. Executive Summary

**SetPoint** is a B2B2C SaaS platform for booking tennis courts in Turkey. It connects end-users (players) with tennis club owners (tenants), allowing real-time search, availability checking, and payment-secured reservations — all without phone calls or manual coordination.

The platform solves three critical problems:

| Problem | SetPoint's Solution |
|---|---|
| Double-bookings at busy clubs | Redis distributed lock engine with 10-minute TTL |
| Fragmented club discovery | City-based search with rating, surface, and price filters |
| Manual payment reconciliation | Stripe PaymentIntent flow with webhook-driven booking confirmation |

---

## 2. Tech Stack

### Why These Choices?

| Layer | Technology | Version | Rationale |
|---|---|---|---|
| **Backend Language** | Go | 1.26 | Compiled, lightweight goroutines, ideal for concurrent booking locks. No runtime overhead. |
| **HTTP Router** | Chi | v5.2 | Stdlib `net/http` compatible, composable middleware, zero-alloc routing. |
| **Database** | PostgreSQL | 16+ | ACID transactions for financial booking data, `pgcrypto` for UUID generation, `NUMERIC` for monetary precision. |
| **Query Layer** | SQLC | v1.31 | Generates type-safe Go from raw SQL. No ORM abstraction leak, full control over queries. |
| **Concurrency Engine** | Redis | 7+ | `SETNX` atomic lock for slot reservation. Sub-millisecond TTL enforcement prevents ghost locks. |
| **Payments** | Stripe | v76 SDK | PaymentIntent API for SCA-compliant EU payments. Webhook-driven confirmation — no polling. |
| **Object Storage** | AWS S3 / R2 | SDK v2 | Content-addressed uploads (SHA-256 key). Compatible with Cloudflare R2 via custom endpoint. |
| **Frontend Framework** | React | 19.2 | Concurrent rendering, automatic batching for smoother booking UX. |
| **State Management** | Zustand | 5.0 | Minimal boilerplate for auth token persistence. No Redux boilerplate. |
| **Server State** | TanStack React Query | 5.x | Automatic cache invalidation, stale-while-revalidate for search results. |
| **Styling** | Tailwind CSS | v4.2 | CSS-first configuration via `@theme` directive, Material Design 3 color tokens. |
| **Build Tool** | Vite | 8.0 | Sub-second HMR, native ESM, tree-shaking for production. |

---

## 3. High-Level System Architecture

```mermaid
graph TB
    subgraph Client["Frontend — React 19 SPA"]
        LP[Landing Page]
        SR[Search Results]
        CD[Club Detail + Booking]
        CO[Checkout / Stripe Elements]
        PR[Profile / Booking History]
        AD[Tenant Dashboard]
    end

    subgraph API["Backend — Go / Chi"]
        MW[Middleware Layer<br/>CORS · Logger · JWT Auth · RBAC]
        PUB[Public Handlers<br/>Tenants · Courts · Availability · Reviews]
        AUTH[Auth Handlers<br/>Register · Login · Me · Avatar]
        BOOK[Booking Handlers<br/>Lock Slot · Webhook Confirm]
        DASH[Dashboard Handlers<br/>Stats · Bookings · Court CRUD · Block]
        UP[Upload Handler<br/>S3 Image Upload]
    end

    subgraph Data["Data Layer"]
        PG[(PostgreSQL<br/>Tenants · Users · Courts<br/>Bookings · Reviews)]
        RD[(Redis<br/>Distributed Locks)]
        S3[(S3 / R2<br/>Club & Avatar Images)]
    end

    subgraph External["External Services"]
        ST[Stripe API<br/>PaymentIntents · Webhooks]
    end

    Client -->|Axios + Bearer JWT| MW
    MW --> PUB
    MW --> AUTH
    MW --> BOOK
    MW --> DASH
    MW --> UP

    PUB --> PG
    AUTH --> PG
    BOOK --> PG
    BOOK --> RD
    BOOK --> ST
    DASH --> PG
    UP --> S3

    ST -->|Webhook POST| BOOK
```

---

## 4. B2B2C Entity Model

SetPoint operates as a three-sided marketplace:

```mermaid
erDiagram
    TENANT ||--o{ COURT : owns
    TENANT ||--o{ USER : employs
    COURT ||--o{ BOOKING : scheduled_on
    USER ||--o{ BOOKING : makes
    BOOKING ||--o| REVIEW : receives
    TENANT ||--o{ REVIEW : rated_by

    TENANT {
        uuid id PK
        text name
        text address
        text city
        numeric rating
        text image_url
        float8 latitude
        float8 longitude
    }

    USER {
        uuid id PK
        text name
        text email UK
        text password_hash
        user_role role
        uuid tenant_id FK
        text avatar_url
        text phone
    }

    COURT {
        uuid id PK
        uuid tenant_id FK
        text name
        surface_type surface_type
        boolean is_indoor
        numeric base_hourly_price
    }

    BOOKING {
        uuid id PK
        uuid court_id FK
        uuid user_id FK
        timestamptz start_time
        timestamptz end_time
        numeric price
        booking_status status
    }

    REVIEW {
        uuid id PK
        uuid booking_id FK
        uuid user_id FK
        uuid tenant_id FK
        int rating
        text comment
    }
```

### Role Definitions (RBAC)

| Role | Permissions | Description |
|---|---|---|
| `USER` | Search, book, pay, review, manage profile | End-user / tennis player |
| `TENANT` | All of USER + court CRUD, dashboard stats, booking management, court blocking, image upload | Club owner tied to a specific tenant via `tenant_id` |
| `ADMIN` | All of TENANT (system-wide) | Platform administrator (future: cross-tenant analytics) |

### Key Business Rules

1. **One review per booking** — enforced by a unique index on `reviews(booking_id)`.
2. **Only CONFIRMED bookings can be reviewed** — validated in application logic.
3. **Courts cascade-delete with tenants** — `ON DELETE CASCADE` on the `courts.tenant_id` FK.
4. **Bookings require payment** — no "free" booking path exists; Stripe webhook confirms status.
5. **Tenant ratings are live-recalculated** — `RecalcTenantRating` runs `AVG(rating)` on every new review.

---

## 5. Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `8080` | HTTP server port |
| `DATABASE_URL` | Yes | dev default | PostgreSQL connection string |
| `REDIS_ADDR` | Yes | `localhost:6379` | Redis host:port |
| `JWT_SECRET` | **Yes** | dev placeholder | HMAC-SHA256 signing key |
| `CORS_ALLOWED_ORIGINS` | No | `localhost:5173,3000` | Comma-separated allowed origins |
| `STRIPE_SECRET_KEY` | Yes | — | Stripe API secret key |
| `STRIPE_WEBHOOK_SECRET` | Yes | — | Stripe webhook signing secret |
| `AWS_REGION` | No | `eu-central-1` | S3 region |
| `AWS_ACCESS_KEY` | Yes | — | S3 access key |
| `AWS_SECRET_KEY` | Yes | — | S3 secret key |
| `AWS_S3_BUCKET` | Yes | — | S3 bucket name |
| `AWS_S3_ENDPOINT` | No | — | Custom S3 endpoint (for R2/MinIO) |
| `VITE_API_URL` | Yes | — | Frontend → Backend base URL |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Yes | — | Stripe publishable key for Elements |

---

## 6. Project Directory Layout

```
set-point/
├── backend/                    # Go API server
│   ├── cmd/api/main.go         # Entrypoint — wiring & graceful shutdown
│   ├── internal/
│   │   ├── api/                # HTTP handlers (auth, booking, court, etc.)
│   │   ├── config/             # Environment config loader
│   │   ├── middleware/         # JWT auth + RBAC middleware
│   │   ├── repository/        # SQLC-generated Go code (DO NOT EDIT)
│   │   ├── service/           # Business logic layer
│   │   └── util/              # UUID/numeric conversion helpers
│   ├── db/
│   │   ├── migrations/        # 7 sequential Postgres migrations
│   │   └── queries/           # Raw SQL files consumed by SQLC
│   ├── sqlc.yaml              # SQLC configuration
│   ├── go.mod / go.sum
│   └── Makefile
├── src/                        # React 19 + TypeScript SPA
│   ├── api/                   # Axios client + React Query hooks
│   ├── components/            # Shared UI (NavBar, Modals, Cards)
│   ├── hooks/                 # Custom hooks (geolocation, scroll reveal)
│   ├── pages/                 # Route-level page components
│   ├── store/                 # Zustand stores (auth, booking)
│   ├── types/                 # TypeScript interfaces
│   ├── App.tsx                # Route definitions
│   ├── main.tsx               # React entry + QueryClient
│   └── index.css              # Tailwind v4 @theme + animations
├── docs/                       # ← YOU ARE HERE
├── package.json
├── vite.config.ts
└── index.html
```
