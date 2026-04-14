# Task 16: Real Data Wiring (Search & Club Detail)

**Goal:** Replace all static HTML mockups and hardcoded TypeScript objects in the `SearchResults` and `ClubDetail` pages with dynamic data fetched from our Go backend using React Query.

## Context
In Task 11 (Backend Phase 8), we built the core Read-Only REST APIs. We have `GET /api/v1/tenants`, `GET /api/v1/tenants/{id}`, and `GET /api/v1/tenants/{id}/courts`. It's time to connect the frontend components to these live endpoints.

## Step 1: Search Results Page (`src/pages/SearchResults.tsx`)
1. Create a React Query hook (e.g., `useSearchTenants(city)`) that utilizes your `axios` client to fetch `GET /api/v1/tenants?city=X`.
2. Extract the `city` query parameter from the URL using `useSearchParams` hook of `react-router-dom`. If no city is specified, fetch all.
3. While the query `isLoading`, render a loading skeleton or a spinner (`Loading...`).
4. Once data arrives, map over `data` and render the `TenantCard` components using the real backend data (`id`, `name`, `address`, `rating`).
5. Remove any static/dummy list variables from the component.

## Step 2: Club Detail Page (`src/pages/ClubDetail.tsx`)
1. Extract the `id` from the URL parameters using `useParams()` from `react-router-dom`.
2. Create two React Query hooks:
   - `useTenantInfo(id)` -> `GET /api/v1/tenants/{id}`
   - `useTenantCourts(id)` -> `GET /api/v1/tenants/{id}/courts`
3. Load and display the live Club Name, Address, and Image.
4. Render the list of loaded courts into the facility tabs or side panel.
5. In case of API failure (`isError`), render a clean generic fallback UI (e.g., "Club not found").

## Step 3: Landing Page Navigation
1. Find the Hero Search Bar in your Landing Page UI.
2. Bind the user's city selection (e.g. typing "Ankara" or selecting from a dropdown) to a React state.
3. When they click the "Search Courts" button, use `useNavigate()` to route them to `/search?city=Ankara`. This will seamlessly feed into Step 1.

## Definition of Done
- No simulated latency or hardcoded `const MOCK_CLUBS` arrays exist in the Search and Detail pages.
- Data successfully propagates from Postgres -> Go API -> Axios -> React Query -> React DOM.
- `MASTER_ROADMAP.md` tracking is updated.
