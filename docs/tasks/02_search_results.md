# TASK 02: Search Results Page Migration

## Objective
Convert the `ui_raw_html/search_results_ankara/code.html` static file into a dynamic React page (`SearchResults.tsx`).

## Reference Blueprint
**Source:** `ui_raw_html/search_results_ankara/code.html`

## Expected Component Structure
Split the raw HTML into modular components. (Remember: `TopNavBar.tsx` and `Footer.tsx` were already created in Task 01. Reuse them.)

### 1. Reusable UI Components (`src/components/`)
- `SearchResultCard.tsx`: The horizontal card displaying a club in the list (`<div class="group bg-surface-container-lowest p-4 rounded-xl...">`).

### 2. Page Specific Components (`src/pages/SearchResults/`)
- `FilterSidebar.tsx`: The `<aside>` containing the search input, surface type toggles, price range slider, and the list of `SearchResultCard`s.
- `MapPlaceholder.tsx`: The `<section>` containing the map image and the absolute positioned map pins.

### 3. Main Page (`src/pages/SearchResults.tsx`)
```tsx
import { TopNavBar } from '../components/TopNavBar';
import { Footer } from '../components/Footer';
import { FilterSidebar } from './SearchResults/FilterSidebar';
import { MapPlaceholder } from './SearchResults/MapPlaceholder';

export default function SearchResults() {
  return (
    <div className="bg-surface font-body text-on-surface antialiased">
      <TopNavBar />
      <main className="pt-20 min-h-screen flex flex-col md:flex-row">
        <FilterSidebar />
        <MapPlaceholder />
      </main>
      <Footer />
    </div>
  );
}
```

## UI/UX & State Management
- **State (`FilterSidebar`):** Setup standard `useState` hooks for Search Query (string), Surface Type (e.g., 'Clay' | 'Hard' | 'Grass' | 'All'), Price Range (number). For now, just logging the state changes in console is fine; no real filtering logic is needed yet.
- **Tailwind:** Convert `class=` to `className=`. Ensure the color classes (e.g., `bg-surface-container-low`, `text-tertiary-fixed`) are preserved.
- **Header Fix:** Ensure the `TopNavBar` used here matches the styling or use a unified prop (like `variant="transparent" | "solid"` if the styling differs from the Landing Page). The raw HTML here gives the header `bg-[#f9f9ff] dark:bg-slate-950`.

## Mock Data
- In `FilterSidebar.tsx`, declare a mock array of 3-4 `Tenant` objects (or extend the ones from Task 01). Map this array to render `<SearchResultCard tenant={tenant} />`.

## Step-by-Step Execution Plan for Claude
1. **Analyze Blueprint:** Read `ui_raw_html/search_results_ankara/code.html`.
2. **Build Components:**
   - Create `src/components/SearchResultCard.tsx`. Pass a `tenant` prop.
   - Create `src/pages/SearchResults/FilterSidebar.tsx`. Add dummy states for filters. Iterate mock data to render cards.
   - Create `src/pages/SearchResults/MapPlaceholder.tsx`. Extract the map pin HTML.
3. **Assemble:** Create `src/pages/SearchResults.tsx` and integrate the layout.
4. **Router:** Update `src/App.tsx` (or router config) to add a route for `/search` -> `<SearchResults />`.
5. **Verify:** Check for broken SVGs, unclosed inputs (`<input />`), and ensure `className` is correct.
