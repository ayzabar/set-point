# SetPoint Landing Page — Redesign Instructions

This file describes all changes to implement on the landing page.
Apply changes **one file at a time**. Do not modify logic unrelated to the described changes.

---

## 1. `src/index.css` — Append to bottom

```css
/* ── Scroll progress bar ── */
#scroll-progress-bar {
  position: fixed; top: 0; left: 0; height: 3px; width: 0%;
  background: theme(--color-tertiary-fixed); z-index: 9999;
  transition: width 0.05s linear;
  box-shadow: 0 0 8px rgba(195, 244, 0, 0.6);
  pointer-events: none;
}

/* ── Page-load animations ── */
@keyframes spSlideDown {
  from { transform: translateY(-100%); opacity: 0; }
  to   { transform: translateY(0);     opacity: 1; }
}
@keyframes spFadeUp {
  from { transform: translateY(32px); opacity: 0; }
  to   { transform: translateY(0);    opacity: 1; }
}
@keyframes spWordIn {
  from { transform: translateY(60px) rotateX(-20deg); opacity: 0; }
  to   { transform: translateY(0)    rotateX(0deg);   opacity: 1; }
}
@keyframes spFadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}

.sp-nav-enter    { animation: spSlideDown 0.6s cubic-bezier(0.16,1,0.3,1) forwards; }
.sp-hero-bg      { animation: spFadeIn 1.2s ease forwards; }
.sp-word         { display: inline-block; opacity: 0; animation: spWordIn 0.7s cubic-bezier(0.16,1,0.3,1) forwards; }
.sp-search-enter { opacity: 0; animation: spFadeUp 0.7s cubic-bezier(0.16,1,0.3,1) 1.1s forwards; }

/* ── Scroll reveal ── */
.sp-reveal { opacity: 0; transform: translateY(40px); transition: opacity 0.7s ease, transform 0.7s ease; }
.sp-reveal.visible { opacity: 1; transform: translateY(0); }

/* ── Club card hover ── */
.sp-club-card           { position: relative; overflow: hidden; border-radius: 1.5rem; cursor: pointer; }
.sp-club-card img       { transition: transform 0.5s cubic-bezier(0.16,1,0.3,1); }
.sp-club-card:hover img { transform: scale(1.08); }

.sp-club-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(to top, rgba(0,66,40,0.9) 0%, transparent 55%);
  opacity: 0; transition: opacity 0.4s ease;
  display: flex; flex-direction: column; justify-content: flex-end; padding: 1.5rem;
}
.sp-club-card:hover .sp-club-overlay { opacity: 1; }

.sp-club-overlay .sp-book-btn {
  background: theme(--color-tertiary-fixed);
  color: theme(--color-on-tertiary-fixed);
  font-weight: 900; padding: 0.6rem 1.4rem; border-radius: 0.75rem;
  font-size: 0.875rem; width: fit-content;
  transform: translateY(12px);
  transition: transform 0.4s cubic-bezier(0.16,1,0.3,1);
}
.sp-club-card:hover .sp-club-overlay .sp-book-btn { transform: translateY(0); }

/* ── CTA pulse rings ── */
@keyframes spPulseRing {
  0%   { transform: scale(0.5); opacity: 0.6; }
  100% { transform: scale(2.5); opacity: 0; }
}
.sp-pulse-ring {
  position: absolute; border-radius: 50%;
  border: 2px solid rgba(195, 244, 0, 0.3);
  width: 300px; height: 300px; pointer-events: none;
  animation: spPulseRing 3.5s ease-out infinite;
}

/* ── Feature icon hover ── */
.sp-feat-icon { transition: transform 0.3s ease; }
.sp-feature-item:hover .sp-feat-icon { transform: scale(1.15); }
```

---

## 2. `src/components/ScrollProgress.tsx` — Create new file

```tsx
import { useEffect } from 'react';

export function ScrollProgress() {
  useEffect(() => {
    const bar = document.getElementById('scroll-progress-bar');
    const onScroll = () => {
      const pct =
        window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100;
      if (bar) bar.style.width = pct + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return <div id="scroll-progress-bar" />;
}
```

---

## 3. `src/pages/Landing/StatsStrip.tsx` — Create new file

```tsx
import { useEffect, useRef, useState } from 'react';

function useCountUp(target: number, duration = 1800, started = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!started) return;
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setVal(Math.floor(ease * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [started, target, duration]);
  return val;
}

export function StatsStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setStarted(true); obs.disconnect(); } },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const players = useCountUp(50000, 1800, started);
  const courts  = useCountUp(500,   1400, started);
  const rating  = useCountUp(49,    1600, started);

  const stats = [
    { val: players >= 1000 ? `${Math.floor(players / 1000)}K+` : String(players), label: 'Active Players' },
    { val: courts + '+', label: 'Courts Listed' },
    { val: (rating / 10).toFixed(1) + '★', label: 'Average Rating' },
  ];

  return (
    <section ref={ref} className="bg-primary py-12 px-8">
      <div className="max-w-4xl mx-auto flex justify-around flex-wrap gap-8">
        {stats.map(({ val, label }, i) => (
          <div
            key={i}
            className={`sp-reveal${started ? ' visible' : ''} text-center`}
            style={{ transitionDelay: `${i * 0.12}s` }}
          >
            <div className="text-[3.5rem] font-black text-tertiary-fixed tracking-tighter leading-none">
              {val}
            </div>
            <div className="text-white/60 font-medium text-sm mt-1 uppercase tracking-widest">
              {label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
```

---

## 4. `src/components/TopNavBar.tsx` — Edit

Add scroll-aware background and entrance animation to the default nav variant.

- Add `useState` for `scrolled` (boolean)
- Add `useEffect` with scroll listener: `setScrolled(window.scrollY > 40)`
- Add `sp-nav-enter` class to the `<nav>` element
- Dynamically add `border-b border-slate-200/20` and slightly more opaque background when `scrolled` is true

```tsx
// Add inside the component (default variant only):
const [scrolled, setScrolled] = useState(false);
useEffect(() => {
  const fn = () => setScrolled(window.scrollY > 40);
  window.addEventListener('scroll', fn, { passive: true });
  return () => window.removeEventListener('scroll', fn);
}, []);

// Update the <nav> className:
<nav className={`fixed top-0 w-full z-50 backdrop-blur-xl flex justify-between items-center px-8 h-20 font-body tracking-tight sp-nav-enter transition-all duration-300 ${
  scrolled ? 'bg-slate-50/90 border-b border-slate-200/20' : 'bg-slate-50/70'
}`}>
```

---

## 5. `src/pages/Landing/HeroSection.tsx` — Edit

### 5a. Animate headline words

Split each headline string into words. Wrap each word in a `<span className="sp-word">` with staggered `animationDelay`.

```tsx
// Replace the existing <h1> elements with:
const words1 = "Your Next Match.".split(' ');
const words2 = "Booked in Seconds.".split(' ');

// Line 1:
<h1 className="text-5xl md:text-8xl font-black text-white tracking-tighter leading-[0.9] mb-2"
    style={{ perspective: '600px' }}>
  {words1.map((w, i) => (
    <span key={i} className="sp-word"
      style={{ animationDelay: `${0.4 + i * 0.12}s`, marginRight: i < words1.length - 1 ? '0.25em' : 0 }}>
      {w}
    </span>
  ))}
</h1>

// Line 2:
<h1 className="text-5xl md:text-8xl font-black text-tertiary-fixed tracking-tighter leading-[0.9] mb-10 text-glow"
    style={{ perspective: '600px' }}>
  {words2.map((w, i) => (
    <span key={i} className="sp-word"
      style={{ animationDelay: `${0.7 + i * 0.12}s`, marginRight: i < words2.length - 1 ? '0.25em' : 0 }}>
      {w}
    </span>
  ))}
</h1>
```

### 5b. Search bar fade-up

Add `sp-search-enter` to the glass-panel search bar wrapper div's className.

---

## 6. `src/components/ClubCard.tsx` — Edit

Wrap the image area in `sp-club-card`, add a static info overlay and a hover overlay with "Book Now →".

```tsx
// Replace the image/card area with:
<div className="sp-club-card h-[320px]">
  <img
    src={tenant.imageUrl}
    alt={tenant.name}
    className="w-full h-full object-cover"
  />
  {/* Static gradient + info */}
  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
  <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
    <div className="flex items-center gap-1 mb-1">
      <span className="material-symbols-outlined text-tertiary-fixed text-[14px]">star</span>
      <span className="font-bold text-xs">{tenant.rating}</span>
    </div>
    <div className="font-black text-lg tracking-tight">{tenant.name}</div>
    <div className="text-xs opacity-80">{tenant.address} · {tenant.city}</div>
  </div>
  {/* Hover overlay */}
  <div className="sp-club-overlay">
    <div className="sp-book-btn">Book Now →</div>
  </div>
</div>
```

---

## 7. `src/pages/Landing/FeaturedClubs.tsx` — Edit

Add scroll-reveal to header and grid. Use `useReveal` hook (see below).

```tsx
// Add useReveal hook (or import from src/hooks/useReveal.ts):
function useReveal(ref: React.RefObject<HTMLElement>, threshold = 0.15) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return visible;
}

// Inside FeaturedClubs:
const headerRef = useRef<HTMLDivElement>(null);
const gridRef   = useRef<HTMLDivElement>(null);
const headerVisible = useReveal(headerRef);
const gridVisible   = useReveal(gridRef);

// Add ref + reveal classes to header div:
<div ref={headerRef} className={`flex justify-between items-end mb-12 sp-reveal ${headerVisible ? 'visible' : ''}`}>

// Wrap each ClubCard:
<div ref={gridRef} className="grid grid-cols-1 md:grid-cols-3 gap-8">
  {tenants.map((tenant, i) => (
    <div
      key={tenant.id}
      className={`sp-reveal ${gridVisible ? 'visible' : ''}`}
      style={{ transitionDelay: `${i * 0.12}s` }}
    >
      <ClubCard tenant={tenant} />
    </div>
  ))}
</div>
```

---

## 8. `src/pages/Landing/FeaturesDetail.tsx` — Edit

### 8a. Scroll reveal on feature list items

Add `useReveal` hook (same as above). Apply `sp-reveal`, `sp-feature-item`, and staggered delays to `<li>` elements. Apply `sp-feat-icon` class to the icon circle div.

### 8b. Live cycling admin slots

```tsx
// Add inside FeaturesDetail (or extract as its own component):
const [activeSlot, setActiveSlot] = useState(0);
useEffect(() => {
  const id = setInterval(() => setActiveSlot(p => (p + 1) % 3), 1800);
  return () => clearInterval(id);
}, []);

// Apply to each slot div — dynamic styles based on whether i === activeSlot:
<div
  className="flex items-center gap-4 p-4 rounded-xl transition-all duration-[400ms]"
  style={i === activeSlot ? {
    background: 'var(--color-primary)',
    color: 'white',
    transform: 'scale(1.02)',
    boxShadow: '0 4px 20px rgba(0,66,40,0.25)',
  } : {
    background: 'var(--color-surface-container)',
    opacity: 0.6,
  }}
>
  {/* existing slot content */}

  {/* Add live indicator dot when active: */}
  {i === activeSlot && (
    <div
      className="ml-auto w-2 h-2 rounded-full bg-tertiary-fixed shrink-0"
      style={{ boxShadow: '0 0 8px var(--color-tertiary-fixed)' }}
    />
  )}
</div>
```

---

## 9. `src/pages/Landing/CallToAction.tsx` — Edit

Add pulse rings behind content and scroll-reveal the text/buttons.

```tsx
import { useEffect, useRef, useState } from 'react';

// Add useReveal hook (same as above)

export function CallToAction() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useReveal(ref);

  return (
    <section className="py-24 bg-primary text-white text-center relative overflow-hidden">
      {/* Pulse rings */}
      {[0, 1, 2].map(i => (
        <div
          key={i}
          className="sp-pulse-ring"
          style={{ top: '50%', left: '50%', marginTop: '-150px', marginLeft: '-150px', animationDelay: `${i * 1.15}s` }}
        />
      ))}

      <div ref={ref} className="max-w-3xl mx-auto px-8 relative z-10">
        <h2 className={`text-5xl font-black tracking-tighter mb-6 sp-reveal ${visible ? 'visible' : ''}`}>
          Ready to hit the baseline?
        </h2>
        <p className={`text-xl text-primary-fixed-dim mb-10 sp-reveal ${visible ? 'visible' : ''}`}
           style={{ transitionDelay: '0.1s' }}>
          Join 50,000+ players who find their perfect court with SetPoint every day.
        </p>
        <div className={`flex flex-col sm:flex-row gap-4 justify-center sp-reveal ${visible ? 'visible' : ''}`}
             style={{ transitionDelay: '0.2s' }}>
          <button className="bg-tertiary-fixed text-on-tertiary-fixed px-10 py-5 rounded-xl font-black text-lg hover:brightness-110 transition-all">
            Start Booking Now
          </button>
          <button className="border-2 border-primary-fixed-dim/50 text-white px-10 py-5 rounded-xl font-black text-lg hover:bg-white/10 transition-all">
            List Your Club
          </button>
        </div>
      </div>
    </section>
  );
}
```

---

## 10. `src/pages/Landing.tsx` — Edit

Add the two new imports and components.

```tsx
import { ScrollProgress } from '../components/ScrollProgress';
import { StatsStrip }     from './Landing/StatsStrip';

export default function Landing() {
  return (
    <div className="bg-surface font-body text-on-surface">
      <ScrollProgress />
      <TopNavBar />
      <HeroSection />
      <StatsStrip />
      <FeaturedClubs />
      <FeaturesDetail />
      <CallToAction />
      <Footer />
    </div>
  );
}
```

---

## Optional: Extract shared hook

To avoid repeating `useReveal` in multiple files, create `src/hooks/useReveal.ts`:

```ts
import { useEffect, useRef, useState } from 'react';

export function useReveal(ref: React.RefObject<HTMLElement>, threshold = 0.15) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return visible;
}
```

Then import it in `FeaturedClubs.tsx`, `FeaturesDetail.tsx`, and `CallToAction.tsx`.
