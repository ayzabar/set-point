# TASK 06: Tenant (Club Owner) Dashboard Migration

## Objective
Convert `ui_raw_html/club_owner_dashboard/code.html` into a React page (`ClubOwnerDashboard.tsx`). This acts as the B2B side of SetPoint, where club admins manage their courts and bookings.

## Reference Blueprint
**Source:** `ui_raw_html/club_owner_dashboard/code.html`

## Expected Component Structure
Unlike the B2C pages, this view has its own unique layout (Sidebar + Main Content area) and DOES NOT use `TopNavBar` or `Footer`.

### 1. Dashboard Layout Components (`src/pages/Dashboard/`)
- `SideNavBar.tsx`: The left fixed navigation `<aside class="h-screen w-64 fixed...">`.
- `DashboardHeader.tsx`: The top bar greeting and "Block Time" / "Quick Book" actions.

### 2. Dashboard Content Components (`src/pages/Dashboard/`)
- `KPIGrid.tsx`: The 3 highlight metric cards (Today's Bookings, Weekly Revenue, Utilization).
- `CalendarGrid.tsx`: The complex court allocation grid. This requires translating the 6-column layout (5 courts + time axis) and the positioned colored blocks (Matches, Maintenance, Training).
- `UtilityPanel.tsx`: The right-side column containing the "Court Status" snapshot and the image card.

### 3. Main Page (`src/pages/ClubOwnerDashboard.tsx`)
```tsx
import { SideNavBar } from './Dashboard/SideNavBar';
import { DashboardHeader } from './Dashboard/DashboardHeader';
import { KPIGrid } from './Dashboard/KPIGrid';
import { CalendarGrid } from './Dashboard/CalendarGrid';
import { UtilityPanel } from './Dashboard/UtilityPanel';

export default function ClubOwnerDashboard() {
  return (
    <div className="bg-surface text-on-surface antialiased flex">
      <SideNavBar />
      
      {/* Main Content Canvas */}
      <main className="ml-64 flex-1 min-h-screen">
        <DashboardHeader />
        <KPIGrid />
        
        <section className="px-12 py-8 flex gap-8">
           <div className="flex-1">
             <CalendarGrid />
           </div>
           
           <div className="w-80">
             <UtilityPanel />
           </div>
        </section>
      </main>
    </div>
  );
}
```

## UI/UX & Tailwind Guidelines
- Ensure `class` is changed to `className` and all SVGs are compliant with React (`strokeWidth`, `strokeDasharray`, etc. for the radial chart in `KPIGrid`).
- The generic B2C TopNavBar/Footer MUST NOT be included here.
- The layout is reliant on `ml-64` on the `<main>` tag to offset the `w-64 fixed` sidebar. Maintain this exact Tailwind structure to preserve the design.

## Mock Data Implementation
- **CalendarGrid**: The HTML hardcodes event blocks. Convert these into a mapping function. Create a dummy array of `Court`s (Court 1 to 5) and an array of `Event` objects (title, type, court_id, start_time). Map this data to render the grid dynamically instead of hardcoding every 24x6 div. 
- You do NOT need Zustand for this UI right now, local mock arrays are sufficient to build the presentational layout.

## Step-by-Step Execution Plan for Claude
1. **Analyze:** Carefully review the HTML to capture the complex nested grid inside the Calendar section.
2. **Scaffold Layout:** Create `SideNavBar` and `DashboardHeader`, then assemble them in `ClubOwnerDashboard.tsx`.
3. **Build KPIs & Utility:** Create the `KPIGrid` and `UtilityPanel`. Copy over the SVG inline charts.
4. **Build the Calendar Engine:** Create `CalendarGrid.tsx`. Design interfaces for the mock events array and render the grid dynamically.
5. **Route Integration:** Add `/admin/dashboard` to `src/App.tsx`.
6. **Verify Component Integrity:** Run the Dev Server. Ensure that the Layout spans the full height, the sidebar is fixed, and the calendar component scrolls horizontally without breaking the bounds.
