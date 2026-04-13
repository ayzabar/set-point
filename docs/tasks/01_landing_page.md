# TASK 01: Landing Page React Migration

## Objective
Convert the static `ui_raw_html/landing_search/code.html` blueprint into a modular React (TypeScript) architecture, following the core system context.

## Reference Blueprint
**Source:** `ui_raw_html/landing_search/code.html`

## Expected Component Structure
Split the raw HTML into the following components to maintain the "small and modular" rule (under 150 lines per file):

### 1. Reusable UI Components (`src/components/`)
- `TopNavBar.tsx`: The top navigation bar (`<nav class="fixed top-0...">`).
- `ClubCard.tsx`: The bento-style card in the "Featured Clubs" section (`<div class="group bg-surface-container-lowest...">`).
- `Footer.tsx`: The footer section (`<footer class="w-full py-12 ...">`).

### 2. Page Specific Components (`src/pages/Landing/`)
*To keep `Landing.tsx` clean, split these sections into their own files within a `Landing` directory or directly in `src/pages/`.*
- `HeroSection.tsx`: Background image and the search bar (`<section class="relative h-[870px]...">`).
- `FeaturedClubs.tsx`: Renders the grid of `ClubCard`s (`<section class="py-24 px-8 bg-surface">`).
- `FeaturesDetail.tsx`: "Elite Management for High-Performance Clubs" geometric/mock app UI section (`<section class="py-24 bg-surface-container-low...">`).
- `CallToAction.tsx`: "Ready to hit the baseline?" section (`<section class="py-24 bg-primary...">`).

### 3. Main Page (`src/pages/Landing.tsx`)
Assemble the layout:
```tsx
import { TopNavBar } from '../components/TopNavBar';
import { Footer } from '../components/Footer';
import { HeroSection } from './Landing/HeroSection';
import { FeaturedClubs } from './Landing/FeaturedClubs';
import { FeaturesDetail } from './Landing/FeaturesDetail';
import { CallToAction } from './Landing/CallToAction';

export default function Landing() {
  return (
    <div className="bg-surface font-body text-on-surface">
      <TopNavBar />
      <HeroSection />
      <FeaturedClubs />
      <FeaturesDetail />
      <CallToAction />
      <Footer />
    </div>
  );
}
```

## UI/UX & Styling Guidelines (Tailwind CSS)
- **JSX Compliance:** Convert all `class="..."` to `className="..."`. Ensure self-closing tags are closed (e.g., `<img />`, `<input />`, `<br />`).
- **Colors & Styles:** The raw HTML already utilizes Tailwind CSS variables provided by the theme (e.g., `bg-primary`, `text-on-surface`, `bg-surface-container-lowest`). Use these directly. **DO NOT hardcode hex values.**
- **Icons:** Keep the `<span className="material-symbols-outlined">...</span>` usage intact. The font/icons are handled globally.
- **SVGs:** If there are raw SVGs (like in the geometric section), ensure `viewBox` stays `viewBox` (camelCase) and attributes like `stroke-width` become `strokeWidth`.

## Mock Data & State Management
- Open `src/types/index.ts` and ensure the `Tenant` interface exists based on `docs/03_DATABASE_SCHEMA.md`.
- In `FeaturedClubs.tsx`, mock an array of 3 `Tenant` objects (dummy data taken from the raw HTML).
- Map over this mock array to render multiple `<ClubCard tenant={tenant} />` components rather than pasting the HTML card structure 3 times.

## Step-by-Step Execution Plan for Claude
1. **Prepare Types:** Open `src/types/index.ts` and add missing interfaces (`User`, `Tenant`, `Court`, `TimeSlot`).
2. **Review Globals:** Check `index.html` to ensure Google Fonts (Inter) and Material Symbols imports match the `<head>` in `ui_raw_html/landing_search/code.html`. Move any `<style>` rules (like `.material-symbols-outlined`) into `src/index.css`.
3. **Build Core Resources:** 
   - Create `src/components/TopNavBar.tsx`.
   - Create `src/components/Footer.tsx`.
   - Create `src/components/ClubCard.tsx` (Prop: `tenant: Tenant`).
4. **Build Sections:** 
   - Create `src/pages/Landing/HeroSection.tsx`.
   - Create `src/pages/Landing/FeaturedClubs.tsx` (Include mock data logic here).
   - Create `src/pages/Landing/FeaturesDetail.tsx`.
   - Create `src/pages/Landing/CallToAction.tsx`.
5. **Assemble & Route:** 
   - Create `src/pages/Landing.tsx` uniting the parts.
   - Update `src/App.tsx` (or main router) to set `Landing` as the root (`/`) route. 
6. **Lint & Verify:** Check for TypeScript errors or console warnings regarding standard DOM properties vs. React props.
