# Task 24: Tenant Court Management & Pricing Engine

**Goal:** Build a dedicated management panel within the Club Owner Dashboard where tenants can add/edit courts, configure base prices, and block time slots for maintenance or tournaments.

## 1. Context & Business Logic
Currently, tenants have a dashboard with a `SideNavBar`, `DashboardHeader`, and `CalendarGrid` on a single page `/admin/dashboard`. As the platform scales, they need a dedicated sub-view (e.g., `/admin/courts`) to manage their physical assets.
- **Courts:** Can be added/edited. Attributes: Name, Surface Type (CLAY, HARD, GRASS, SYNTHETIC), Indoor/Outdoor, and Base Hourly Price.
- **Visual Badging:** We want high-end UI cues. E.g., Clay courts get an earth-tone badge, Grass gets a green badge, etc.
- **Manual Blocking (Maintenance/Tournaments):** The owner needs to block out dates/times. Under the hood, this uses the same schedule grid but visually renders differently (e.g., striped pattern) to denote a non-customer booking.

## 2. Frontend Implementation Checklist

### [ ] Step 1: Nested Routing & Dashboard Navigation
- **Action:** Convert `/admin/dashboard` into a nested layout configuration in `App.tsx` and `ClubOwnerDashboard.tsx`.
- **Details:** 
  - The main dashboard wrapper should output `<Outlet />` for its main content area.
  - Create an `Overview.tsx` (the current KPI + Calendar view).
  - Create a `CourtsManagement.tsx` (the new view).
  - Update `SideNavBar.tsx` to include "Overview" and "Courts" links with active states.

### [ ] Step 2: Court Management Panel (`CourtsManagement.tsx`)
- **Action:** Build a modern, scrollable table or grid layout listing the tenant's current courts.
- **Details:**
  - Display Court Name, Surface Type (with distinctly colored badges matching the surface), Environment (Indoor/Outdoor), and Base Price.
  - Include an "Add New Court" primary button that opens `CourtModal.tsx`.
  - Include an "Edit" action button per row.

### [ ] Step 3: Add/Edit Court Modal (`CourtModal.tsx`)
- **Action:** Create a form modal for creating or updating a court.
- **Inputs:**
  - `Name` (Text input)
  - `Surface Type` (Select or toggle group: CLAY, HARD, GRASS, SYNTHETIC)
  - `Environment` (Radio group: Indoor vs Outdoor)
  - `Base Hourly Price` (Number input, min: 100)
- **Rules:** Follow Tailwind v4 spacing. Use Toast notifications for success/error feedback.

### [ ] Step 4: Maintenance & Block Scheduler Integrations
- **Action:** Add a "Block Time Slots" functional button (could be in the new Court Panel or inside CalendarGrid/UtilityPanel).
- **Details:**
  - Opens a `BlockModal.tsx` asking for: Target Court, Date Range, Time Range, Reason (Maintenance, Tournament, Lesson).
  - **Crucial UI addition:** When rendering blocked slots on the `CalendarGrid.tsx`, they MUST look visually distinct from normal user bookings (e.g., using Tailwind's `bg-error/20` with a diagonally striped background pattern, and red text) to clearly signal they are administrative blocks.

## 3. Backend Alignment (Reference for Developer)
*The frontend expects to call the following API endpoints (via React Query mutations). You will mock these hooks or build the API services if directed:*
- `GET /tenant/courts` - Returns list of courts.
- `POST /tenant/courts` - Inserts a new court.
- `PUT /tenant/courts/{id}` - Updates a court.
- `POST /tenant/courts/{id}/block` - Blocks schedules (inserts `MAINTENANCE` bookings).

## 4. Execution Rules
- Maintain the exact Tailwind CSS variables and aesthetics of SetPoint. Do not use generic defaults.
- Do not break existing API calls; write new `useMutations` for adding/editing courts in `src/api/hooks.ts`.
