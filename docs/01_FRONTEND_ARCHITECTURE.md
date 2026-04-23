# Frontend Architecture

> **Stack:** React 19.2 · TypeScript 6 · Vite 8 · Tailwind CSS v4 · Zustand 5 · TanStack React Query 5  
> **Last Updated:** 2026-04-23

---

## 1. Folder Structure Topology

```
src/
├── api/
│   ├── client.ts              # Axios instance with auth interceptor
│   └── hooks.ts               # All React Query hooks (queries + mutations)
│
├── assets/                    # Static images, icons
│
├── components/                # Shared, reusable UI components
│   ├── ClubCard.tsx           # Club card for featured section
│   ├── Footer.tsx             # Global footer
│   ├── LoginModal.tsx         # Auth modal — email/password login
│   ├── SignupModal.tsx        # Registration modal — name/email/phone/password
│   ├── ProtectedRoute.tsx     # RBAC-aware route guard
│   ├── ScrollProgress.tsx     # Scroll progress indicator bar
│   ├── SearchResultCard.tsx   # Club card for search results page
│   └── TopNavBar.tsx          # Global navigation bar (default + checkout variants)
│
├── hooks/
│   ├── useGeolocation.ts      # Browser Geolocation API + Haversine distance
│   └── useReveal.ts           # IntersectionObserver scroll animation trigger
│
├── pages/
│   ├── Landing/               # Landing page sub-components
│   │   ├── HeroSection.tsx    # Hero banner with search input
│   │   ├── StatsStrip.tsx     # Animated statistics bar
│   │   ├── FeaturedClubs.tsx  # Top-rated clubs carousel
│   │   ├── FeaturesDetail.tsx # "How it Works" feature section
│   │   └── CallToAction.tsx   # Bottom CTA section
│   ├── Landing.tsx            # Landing page composition root
│   │
│   ├── SearchResults/         # Search sub-components
│   ├── SearchResults.tsx      # Search results page
│   │
│   ├── ClubDetail/            # Club detail sub-components
│   │   ├── ClubIdentity.tsx   # Club name, address, rating
│   │   ├── GalleryBento.tsx   # Image gallery grid
│   │   ├── Facilities.tsx     # Court list with surface/indoor info
│   │   ├── NoticeBox.tsx      # Club policy notices
│   │   ├── ClubReviews.tsx    # Reviews section (live from API)
│   │   └── Booking/
│   │       └── BookingSidebar.tsx  # Date/court/slot picker + lock button
│   ├── ClubDetail.tsx         # Club detail page composition root
│   │
│   ├── Checkout/              # Checkout sub-components
│   │   ├── CheckoutHeader.tsx # Step indicator
│   │   ├── PaymentForm.tsx    # Stripe Elements card input
│   │   ├── BillingAddress.tsx # Address fields
│   │   └── OrderSummary.tsx   # Booking summary + price breakdown
│   ├── Checkout.tsx           # Checkout page with Stripe Elements provider
│   │
│   ├── BookingConfirmed/      # Confirmation sub-components
│   ├── BookingConfirmed.tsx   # Post-payment success page
│   │
│   ├── Profile/               # Profile sub-components
│   ├── Profile.tsx            # User profile + booking history + review submission
│   │
│   ├── Dashboard/             # Tenant dashboard sub-views
│   │   ├── Overview.tsx       # Revenue stats + recent bookings
│   │   └── CourtsManagement.tsx  # Court CRUD interface
│   └── ClubOwnerDashboard.tsx # Dashboard layout shell with sidebar nav
│
├── store/
│   ├── useAuthStore.ts        # Zustand: JWT token + user identity persistence
│   └── useBookingStore.ts     # Zustand: pending booking slot (ephemeral)
│
├── types/
│   └── index.ts               # Shared TypeScript interfaces
│
├── App.tsx                    # Route definitions
├── main.tsx                   # React 19 createRoot + QueryClientProvider
└── index.css                  # Tailwind v4 @theme + custom animations
```

---

## 2. State Management Strategy

SetPoint uses a **dual-store architecture** that cleanly separates concerns:

```mermaid
graph LR
    subgraph Client_State["Client State — Zustand"]
        AUTH["useAuthStore<br/>token · user · login() · logout()"]
        BOOK["useBookingStore<br/>pendingSlot · setPendingSlot() · clearPendingSlot()"]
    end

    subgraph Server_State["Server State — React Query"]
        TQ1["useSearchTenants()"]
        TQ2["useTenantInfo()"]
        TQ3["useTenantCourts()"]
        TQ4["useCourtAvailability()"]
        TQ5["useTenantStats()"]
        TQ6["useTenantBookings()"]
        TQ7["useProfile()"]
        TQ8["useUserBookings()"]
        TQ9["useClubReviews()"]
        TM1["useLockSlot()"]
        TM2["useSignup()"]
        TM3["useUpdateProfile()"]
        TM4["useUploadAvatar()"]
        TM5["useSubmitReview()"]
        TM6["useAddCourt() · useUpdateCourt() · useDeleteCourt()"]
    end

    AUTH -->|Bearer token| TQ1
    BOOK -->|clientSecret| Stripe_Elements
```

### Zustand Stores

| Store | Persistence | Purpose |
|---|---|---|
| `useAuthStore` | `localStorage` via `zustand/persist` | Survives page reloads. Stores JWT token and decoded user identity (`id`, `role`, `tenantId`). |
| `useBookingStore` | In-memory only (no persist) | Holds the current booking slot during the checkout flow. Cleared on confirmation or navigation. |

### React Query Configuration

```typescript
// Global defaults (main.tsx)
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,  // 5 minutes
      retry: 1,                   // Single retry on failure
    },
  },
});
```

### Cache Invalidation Patterns

| Mutation | Invalidates |
|---|---|
| `useLockSlot` (on error) | `court-availability` for the specific court/date |
| `useAddCourt` / `useUpdateCourt` / `useDeleteCourt` | `own-courts`, `tenant-courts` |
| `useUploadClubImage` | `tenants`, `tenant` |
| `useUpdateProfile` / `useUploadAvatar` | `profile` |
| `useSubmitReview` | `user-bookings`, `club-reviews` |
| `useBlockCourt` | `tenant-bookings`, `court-availability` |

---

## 3. Routing & Protected Route Flow

### Route Map

| Path | Component | Auth Required | Allowed Roles |
|---|---|---|---|
| `/` | `Landing` | No | — |
| `/search` | `SearchResults` | No | — |
| `/club/:id` | `ClubDetail` | No | — |
| `/checkout` | `Checkout` | No* | — |
| `/booking-confirmed` | `BookingConfirmed` | No | — |
| `/profile` | `Profile` | **Yes** | `USER`, `TENANT`, `ADMIN` |
| `/admin` | `ClubOwnerDashboard` | **Yes** | `TENANT`, `ADMIN` |
| `/admin/overview` | `Overview` | **Yes** | `TENANT`, `ADMIN` |
| `/admin/courts` | `CourtsManagement` | **Yes** | `TENANT`, `ADMIN` |

> *Checkout requires a `pendingSlot` in the booking store (set during the lock flow on ClubDetail), but does not enforce auth at the route level — the lock API call itself requires a JWT.

### ProtectedRoute Component

```mermaid
flowchart TD
    A[User navigates to protected route] --> B{Is user logged in?}
    B -->|No| C[Redirect to /]
    B -->|Yes| D{Does user.role match allowed roles?}
    D -->|No| E[Redirect to /]
    D -->|Yes| F[Render children]
```

The `ProtectedRoute` component wraps protected page components and checks:
1. A valid `user` object exists in `useAuthStore`
2. The user's `role` is included in the `roles` prop array

If either check fails, the user is silently redirected to the landing page.

### Auth Flow

```mermaid
sequenceDiagram
    participant U as User
    participant M as LoginModal
    participant AX as Axios Client
    participant API as /auth/login
    participant ZS as useAuthStore

    U->>M: Enter email + password
    M->>AX: POST /auth/login
    AX->>API: { email, password }
    API-->>AX: { token: "eyJ..." }
    AX-->>M: Response
    M->>M: jwtDecode(token) → { sub, role, tenant_id }
    M->>ZS: login(token, { id, role, tenantId })
    ZS->>ZS: Persist to localStorage('auth-storage')
    M->>M: Close modal
```

### Axios Interceptors

**Request Interceptor:** Reads `auth-storage` from `localStorage`, extracts the JWT token, and attaches it as `Authorization: Bearer <token>` to every outgoing request.

**Response Interceptor:** If any API response returns `401 Unauthorized`, the interceptor automatically calls `useAuthStore.getState().logout()` and redirects to `/`.

---

## 4. Tailwind CSS v4 Conventions

### Configuration Approach

SetPoint uses Tailwind CSS v4's **CSS-first configuration** via the `@theme` directive in `index.css`. There is no `tailwind.config.js` — all design tokens are defined directly in CSS.

```css
@import "tailwindcss";

@theme {
  --color-primary: #004228;
  --color-on-primary: #ffffff;
  --color-surface: #f9f9ff;
  /* ... full Material Design 3 token set */
  --font-headline: "Inter", sans-serif;
  --font-body: "Inter", sans-serif;
}
```

### Design System — Material Design 3 Tokens

The color palette follows the **Material Design 3** naming convention:

| Token Category | Example Tokens | Usage |
|---|---|---|
| **Primary** | `primary`, `on-primary`, `primary-container` | Buttons, active links, brand identity |
| **Secondary** | `secondary`, `on-secondary`, `secondary-container` | Subtle text, labels, muted UI |
| **Tertiary** | `tertiary`, `tertiary-fixed` | Accent elements — CTA buttons, highlights |
| **Error** | `error`, `on-error`, `error-container` | Form validation, error states |
| **Surface** | `surface`, `on-surface`, `surface-variant`, `surface-dim` | Backgrounds, cards, containers |
| **Outline** | `outline`, `outline-variant` | Borders, dividers |

### Typography

All text uses **Inter** via Google Fonts, configured in three semantic roles:
- `font-headline` — Section titles, hero text
- `font-body` — Body text, form labels
- `font-label` — Small labels, metadata

### Custom CSS Classes

| Class | Purpose |
|---|---|
| `.glass-panel` | Frosted glass effect: `rgba(255,255,255,0.8)` + `backdrop-filter: blur(20px)` |
| `.text-glow` | Subtle text shadow with tertiary color |
| `.sunlight-shadow` | Soft ambient box-shadow for cards |
| `.stripe-diagonal` | Repeating diagonal stripe pattern (error/maintenance indicator) |
| `.no-scrollbar` | Hides scrollbars on overflow containers |
| `.sp-club-card` | Club card with hover-scale image + gradient overlay |
| `.sp-reveal` | IntersectionObserver-triggered fade-up animation |
| `.sp-nav-enter` | Slide-down animation for the navbar |
| `.sp-word` | Per-word staggered entrance animation |
| `.sp-pulse-ring` | Expanding ring animation for CTAs |

### Animation System

Four core `@keyframes` power the page-load and scroll animations:

```
spSlideDown   — Navbar entrance (slide from top)
spFadeUp      — Content entrance (fade + slide up)
spWordIn      — Hero text per-word entrance (3D rotate + fade)
spFadeIn      — Simple opacity fade
```

Scroll-reveal animations are triggered by the `useReveal` hook, which uses `IntersectionObserver` to add the `.visible` class to `.sp-reveal` elements.

---

## 5. Key Frontend Patterns

### Component Composition

Pages are composed from sub-components stored in co-located directories:

```
pages/
├── Landing.tsx          ← Composition root (imports sub-components)
└── Landing/
    ├── HeroSection.tsx  ← Self-contained section
    ├── StatsStrip.tsx
    ├── FeaturedClubs.tsx
    └── ...
```

### Data Fetching Convention

All API calls go through `src/api/hooks.ts`, which exports **named hooks** that map 1:1 to backend endpoints:

```
useSearchTenants()     → GET  /tenants?city=
useTenantInfo(id)      → GET  /tenants/:id
useTenantCourts(id)    → GET  /tenants/:id/courts
useCourtAvailability() → GET  /courts/:id/availability?date=
useLockSlot()          → POST /bookings/lock
useProfile()           → GET  /me
```

All queries use `enabled` flags to prevent fetching when parameters are missing.

### Stripe Integration

The checkout page wraps content in Stripe's `<Elements>` provider, passing the `clientSecret` from the lock mutation:

```
Lock Slot → API returns clientSecret → Store in useBookingStore → Navigate to /checkout → Stripe Elements renders card input → confirmPayment() → Stripe webhook confirms → Backend creates booking
```
