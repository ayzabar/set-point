# Design System Document: Tactical Precision & Court Geometry

## 1. Overview & Creative North Star: "The Championship Baseline"
The vision for this design system is **The Championship Baseline**. We are moving away from the cluttered, "box-heavy" look of traditional SaaS dashboards. Instead, we are treating the interface as a professional tennis court: a space defined by immense clarity, purposeful lines, and high-velocity movement. 

The "Championship Baseline" aesthetic relies on **Architectural Asymmetry**. We use expansive whitespace to focus the user’s eye, punctuated by "Volt Yellow" accents that act like a tennis ball crossing the court—fast, directional, and impossible to miss. By utilizing tonal layering instead of rigid borders, we create a digital environment that feels premium, fluid, and custom-tailored for high-performance court management.

---

## 2. Colors: Tonal Depth & The "No-Line" Rule
To achieve a high-end editorial feel, we abandon the "grid of boxes." We define structure through surface elevation and atmospheric depth.

### The "No-Line" Rule
**Explicit Instruction:** Do not use 1px solid borders to section off the UI. 
Boundaries must be defined solely through background color shifts. A `surface-container-low` section sitting on a `surface` background provides all the separation a professional eye needs. This mimics the subtle shift of light across a physical court.

### Surface Hierarchy & Nesting
Treat the UI as layered sheets of fine material. 
*   **Base Layer:** `surface` (#f9f9ff) – The primary canvas.
*   **Secondary Content:** `surface-container-low` (#f0f3ff) – Use for sidebars or secondary navigation.
*   **Active Workspaces:** `surface-container-lowest` (#ffffff) – Use for the main data entry or "Court Schedule" cards to make them pop against the off-white background.

### The "Glass & Gradient" Rule
To inject "soul" into the SaaS environment:
*   **Glassmorphism:** For floating modals or "Quick Book" overlays, use `surface` colors at 80% opacity with a `20px` backdrop-blur. 
*   **Signature Gradients:** Main Action CTAs should transition subtly from `primary` (#004228) to `primary-container` (#005c3a) at a 135° angle. This adds a tactile, three-dimensional quality that flat hex codes lack.

---

## 3. Typography: Editorial Authority
We use **Inter** to convey a sense of technical precision. The hierarchy is designed to be "scannable at high velocity."

*   **Display (lg/md):** Reserved for high-level data (e.g., "42 Courts Occupied"). Use tight letter-spacing (-0.02em) to give it a modern, aggressive stance.
*   **Headline (sm/md):** Your primary navigational anchors. These should feel authoritative and use `on-surface` (#121c2c).
*   **Title (sm):** Used for card headings. Pair this with `primary` (#004228) color to denote active sections.
*   **Body (md/lg):** The workhorse. Ensure a line height of at least 1.5 to maintain the "court geometry" feel of openness.
*   **Label (sm/md):** All labels for court numbers or time slots should be in **All Caps** with +0.05em letter spacing to mimic the utilitarian markings on a professional court.

---

## 4. Elevation & Depth: Tonal Layering
Traditional drop shadows are too "dirty" for this aesthetic. We use light to define space.

*   **The Layering Principle:** Place a `surface-container-lowest` card on a `surface-container-low` section. This "natural lift" is the hallmark of premium UI.
*   **Ambient Shadows:** For floating elements (Select Menus, Modals), use a "Sunlight" shadow: 
    *   `box-shadow: 0 12px 32px -4px rgba(18, 28, 44, 0.08);`
    *   The shadow is a tint of our `on-surface` slate, not a neutral grey, making it feel integrated into the environment.
*   **The Ghost Border Fallback:** If a border is required for accessibility (e.g., input fields), use `outline-variant` at **15% opacity**. Never 100%.

---

## 5. Components: The Geometric Primitives

### Buttons
*   **Primary:** Gradient (Primary to Primary-Container), white text, `md` (0.375rem) radius.
*   **Action CTA:** `tertiary-fixed` (Volt Yellow #c3f400) with `on-tertiary-fixed` (Dark Slate) text. Use this *only* for the "Book Now" or "Finalize" actions.
*   **Tertiary:** No background, `primary` text. Underline on hover with a 2px offset to mimic a court line.

### Cards & Lists
*   **Forbid Divider Lines:** Separate list items using vertical white space (16px/24px) or a subtle background toggle between `surface-container-low` and `surface-container-lowest`. 
*   **Interactive State:** On hover, a card should not move; instead, the background should shift to `surface-bright`.

### Court Schedule Grid
*   Instead of a standard calendar, use high-contrast "Court Lines." Time slots are separated by `surface-dim` blocks. 
*   **Active Bookings:** Use `primary` blocks with a `tertiary` (Volt Yellow) "Active Indicator" bar (4px) on the left edge.

### Inputs
*   Background should be `surface-container-lowest`. 
*   Focus state: A 2px "Volt Yellow" bottom-border only. This keeps the layout feeling like a flat, architectural plan.

---

## 6. Do’s and Don’ts

### Do
*   **Do** embrace "uncomfortable" amounts of whitespace. It conveys luxury and focus.
*   **Do** use `tertiary-fixed` (Volt Yellow) sparingly. It is a laser, not a paint bucket.
*   **Do** use asymmetrical layouts (e.g., a wide main view with a slim, floating utility panel) to break the "template" feel.

### Don't
*   **Don’t** use 100% black. Always use `on-surface` (#121c2c) for text.
*   **Don’t** use standard "heavy" shadows. If the shadow is noticeable at first glance, it is too dark.
*   **Don’t** use borders to separate the sidebar from the main content. Use a background color shift from `surface-container-low` to `surface`.