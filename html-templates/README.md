# SetPoint — Static HTML Templates

Standalone, framework-free HTML versions of the SetPoint tennis-court booking
site. These are meant to be handed off as pure markup + CSS — no React, no build
step, no backend. Open any `.html` file directly in a browser (or double-click it)
and it renders.

## Pages

| File | Screen |
| --- | --- |
| `index.html` | Landing page (hero, stats, featured clubs, how-it-works, CTA) |
| `search.html` | Search results (filters sidebar + map) |
| `club-detail.html` | Club detail (gallery, facilities, reviews, booking sidebar) |
| `checkout.html` | Checkout (payment + billing + order summary) |
| `booking-confirmed.html` | Booking confirmation (QR ticket + details) |
| `404.html` | Not-found page |

The pages link to each other, so you can click through the whole booking flow
(Landing → Search → Club → Checkout → Confirmed).

## How the styling works

- Styling uses **Tailwind CSS v4** via the official browser CDN
  (`@tailwindcss/browser@4`) — no compile step required.
- `assets/setpoint-theme.js` injects the shared design theme (the exact colour
  palette and custom utilities from the real app's `src/index.css`) so every
  page shares one source of truth. It must load **before** the Tailwind CDN
  script — the pages already do this in the right order.
- `assets/setpoint.js` adds light interactivity: scroll-reveal animations,
  the sticky-nav effect, the mobile menu, count-up stats, and the animated
  "Admin View" schedule on the landing page.
- Fonts: **Inter** and **Material Symbols Outlined**, loaded from Google Fonts.

## Requirements

An internet connection the first time you open a page — the Tailwind CDN, Google
Fonts, and the demo images are fetched over the network. Everything else is
self-contained in this folder.

## Notes

- All data (club names, prices, reviews, slots) is **static placeholder content**
  for demonstration. There is no live API.
- Forms and buttons are visual only; the "Pay Now" / "Proceed" buttons simply
  navigate to the next page in the flow.
- To productionize, swap the browser Tailwind CDN for a compiled stylesheet.
