/*
 * SetPoint — shared design theme for the static HTML templates.
 *
 * This injects a `<style type="text/tailwindcss">` block that the
 * Tailwind v4 browser build (@tailwindcss/browser@4) picks up at startup.
 * Load it in <head> BEFORE the Tailwind CDN script:
 *
 *   <script src="assets/setpoint-theme.js"></script>
 *   <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
 *
 * Colours and custom utilities mirror the app's src/index.css so the
 * templates render with the same visual language.
 */
(function () {
  var css = `
  @theme {
    --color-primary: #004228;
    --color-on-primary: #ffffff;
    --color-primary-container: #005C3A;
    --color-on-primary-container: #86d2a7;
    --color-primary-fixed: #a6f3c6;
    --color-primary-fixed-dim: #8ad6ab;
    --color-on-primary-fixed: #002112;
    --color-on-primary-fixed-variant: #005233;
    --color-inverse-primary: #8ad6ab;

    --color-secondary: #555f71;
    --color-on-secondary: #ffffff;
    --color-secondary-container: #d6e0f6;
    --color-on-secondary-container: #596376;
    --color-secondary-fixed: #d9e3f9;
    --color-secondary-fixed-dim: #bdc7dc;
    --color-on-secondary-fixed: #121c2c;
    --color-on-secondary-fixed-variant: #3d4759;

    --color-tertiary: #303e00;
    --color-on-tertiary: #ffffff;
    --color-tertiary-container: #445700;
    --color-on-tertiary-container: #a8d200;
    --color-tertiary-fixed: #c3f400;
    --color-tertiary-fixed-dim: #abd600;
    --color-on-tertiary-fixed: #161e00;
    --color-on-tertiary-fixed-variant: #3c4d00;

    --color-error: #ba1a1a;
    --color-on-error: #ffffff;
    --color-error-container: #ffdad6;
    --color-on-error-container: #93000a;

    --color-surface: #f9f9ff;
    --color-on-surface: #121c2c;
    --color-surface-variant: #d9e3f9;
    --color-on-surface-variant: #3f4942;
    --color-surface-dim: #d0daf0;
    --color-surface-bright: #f9f9ff;
    --color-surface-container: #e7eeff;
    --color-surface-container-low: #f0f3ff;
    --color-surface-container-high: #dee8ff;
    --color-surface-container-highest: #d9e3f9;
    --color-surface-container-lowest: #ffffff;
    --color-surface-tint: #1b6b48;
    --color-inverse-surface: #273141;
    --color-inverse-on-surface: #ebf1ff;

    --color-outline: #6f7a72;
    --color-outline-variant: #bfc9c0;
    --color-background: #f9f9ff;
    --color-on-background: #121c2c;

    --font-headline: "Inter", sans-serif;
    --font-body: "Inter", sans-serif;
    --font-label: "Inter", sans-serif;
  }

  body { font-family: "Inter", sans-serif; }

  .material-symbols-outlined {
    font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
  }

  .glass-panel {
    background: rgba(255, 255, 255, 0.8);
    backdrop-filter: blur(20px);
  }

  .text-glow { text-shadow: 0 0 20px rgba(195, 244, 0, 0.2); }

  .sunlight-shadow { box-shadow: 0 12px 32px -4px rgba(18, 28, 44, 0.08); }

  .stripe-diagonal {
    background-image: repeating-linear-gradient(
      -45deg,
      transparent,
      transparent 4px,
      rgba(186, 26, 26, 0.08) 4px,
      rgba(186, 26, 26, 0.08) 8px
    );
  }

  .no-scrollbar::-webkit-scrollbar { display: none; }
  .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

  /* Scroll progress bar */
  #scroll-progress-bar {
    position: fixed; top: 0; left: 0; height: 3px; width: 0%;
    background: var(--color-tertiary-fixed); z-index: 9999;
    transition: width 0.05s linear;
    box-shadow: 0 0 8px rgba(195, 244, 0, 0.6);
    pointer-events: none;
  }

  /* Page-load animations */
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

  /* Scroll reveal */
  .sp-reveal { opacity: 0; transform: translateY(40px); transition: opacity 0.7s ease, transform 0.7s ease; }
  .sp-reveal.visible { opacity: 1; transform: translateY(0); }

  /* Club card hover */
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
    background: var(--color-tertiary-fixed);
    color: var(--color-on-tertiary-fixed);
    font-weight: 900; padding: 0.6rem 1.4rem; border-radius: 0.75rem;
    font-size: 0.875rem; width: fit-content;
    transform: translateY(12px);
    transition: transform 0.4s cubic-bezier(0.16,1,0.3,1);
  }
  .sp-club-card:hover .sp-club-overlay .sp-book-btn { transform: translateY(0); }

  /* CTA pulse rings */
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

  /* Feature icon hover */
  .sp-feat-icon { transition: transform 0.3s ease; }
  .sp-feature-item:hover .sp-feat-icon { transform: scale(1.15); }
  `;

  var style = document.createElement('style');
  style.setAttribute('type', 'text/tailwindcss');
  style.textContent = css;
  document.head.appendChild(style);
})();
