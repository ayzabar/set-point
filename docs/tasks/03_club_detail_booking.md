# TASK 03: Club Detail & Booking Engine Migration

## Objective
Convert `ui_raw_html/club_detail_booking/code.html` into a highly interactive React page (`ClubDetail.tsx`), handling the core booking state mechanics.

## Reference Blueprint
**Source:** `ui_raw_html/club_detail_booking/code.html`

## Expected Component Structure

### 1. Detail Components (`src/pages/ClubDetail/`)
*(Left Column of the grid)*
- `ClubIdentity.tsx`: The title, rating, and address header.
- `GalleryBento.tsx`: The 4-image grid.
- `Facilities.tsx`: Facility icons and the mini-map.
- `NoticeBox.tsx`: The maintenance notice banner.

### 2. Booking Engine Components (`src/pages/ClubDetail/Booking/`)
*(Right Column `<aside>` - THIS IS CRITICAL)*
- `BookingSidebar.tsx`: The main container managing the booking state.
- `DateSelector.tsx`: Horizontally scrolling dates.
- `CourtSelector.tsx`: Court selection buttons.
- `TimeSlotGrid.tsx`: Available/Locked/Booked slots list.
- `CheckoutSummary.tsx`: Price calculation and "Proceed" button.

### 3. Main Page (`src/pages/ClubDetail.tsx`)
```tsx
import { TopNavBar } from '../components/TopNavBar';
import { Footer } from '../components/Footer';
// ... other imports

export default function ClubDetail() {
  return (
    <div className="bg-surface text-on-surface">
      <TopNavBar />
      <main className="pt-28 pb-20 max-w-7xl mx-auto px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12">
          {/* Left Column */}
          <section className="space-y-8">
             <ClubIdentity />
             <GalleryBento />
             <Facilities />
             <NoticeBox />
          </section>
          
          {/* Right Column */}
          <aside className="relative">
             <BookingSidebar />
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}
```

## Business Logic & State Management (Zustand or Local State)
- The core logic resides in `BookingSidebar`. Implement local `useState` for:
  - `selectedDate`: string (e.g., '2024-10-14')
  - `selectedCourtId`: string
  - `selectedSlotId`: string | null
- **Visual States for TimeSlots:** Parse the raw HTML for the 4 states:
  - `Available`: White background, hover effect showing "SELECT SLOT".
  - `Selected`: `bg-tertiary-fixed/10 border-2 border-tertiary-fixed`.
  - `Locked`: `bg-primary-fixed-dim/20`.
  - `Booked`: `opacity-60 line-through`.

## Mock Data
Use the types from `docs/03_DATABASE_SCHEMA.md`.
- Create a dummy array of `Court`s (e.g., Court 1, Court 2).
- Create a dummy array of `TimeSlot`s for a specific court/date with mixed statuses (`AVAILABLE`, `LOCKED`, `CONFIRMED`).

## Step-by-Step Execution Plan for Claude
1. **Analyze:** Read `ui_raw_html/club_detail_booking/code.html` carefully, paying attention to the intricate Tailwind classes in the Booking sidebar.
2. **Left Column:** Scaffold `ClubIdentity`, `GalleryBento`, `Facilities`, and `NoticeBox` as static presentational components.
3. **Right Column (Booking Engine):** 
   - Scaffold `BookingSidebar` and hold state here.
   - Build `DateSelector`, `CourtSelector`, `TimeSlotGrid`, mapping over mock data.
   - Pass state and setters down as props. Implement `onClick` to change the `selectedSlotId` and visually highlight it.
4. **Assemble & Route:** Create `ClubDetail.tsx` and route `/club/:id` to it in `src/App.tsx`.
5. **Verify:** Test the interaction where clicking an "Available" slot changes it to "Selected", and updates the `CheckoutSummary` total price.
