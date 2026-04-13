# FRONTEND ARCHITECTURE & RULES

## 1. UI/UX & Design System
- We use Tailwind v4. The color palette is strictly defined in `src/index.css`:
  - `primary`: `#005C3A` (Wimbledon Green)
  - `accent`: `#CCFF00` (Volt Yellow / Tennis Ball)
  - `background`: `#F8F9FA` (Court Line White)
- **Rule:** Use `className="bg-primary text-white"` etc. Do not hardcode hex codes in TSX files.

## 2. Component Structure
- Keep components small and modular. 
- If a component exceeds 150 lines, split it.
- **Directory mapping:**
  - `src/components/`: Reusable UI parts (Buttons, Navbars, CourtCards).
  - `src/pages/`: Full screen views (Landing, SearchResults, Dashboard).

## 3. Routing & State
- **Router:** Use `react-router-dom`.
- **State Management:** - Use `useState` for local component state (e.g., dropdown toggles).
  - We will use `zustand` for global state (e.g., User Session, Cart/Pending Bookings). Do not set up Redux.

## 4. Translation from `ui_raw_html`
When translating static HTML to React:
- Convert `class=` to `className=`.
- Convert self-closing tags properly (e.g., `<img ... />`, `<input ... />`).
- Extract SVGs into separate components if they clutter the markup.
