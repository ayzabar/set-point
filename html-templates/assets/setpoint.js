/*
 * SetPoint — shared runtime behaviour for the static HTML templates.
 * All hooks are opt-in via data-attributes / element ids, so the same
 * script can be dropped into every page without breaking anything.
 */
(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    /* ── Scroll progress bar ─────────────────────────────── */
    var bar = document.getElementById('scroll-progress-bar');
    if (bar) {
      var onScroll = function () {
        var h = document.documentElement;
        var scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
        bar.style.width = Math.min(scrolled * 100, 100) + '%';
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    /* ── Sticky nav background on scroll ─────────────────── */
    var nav = document.querySelector('[data-nav]');
    if (nav) {
      var onNavScroll = function () {
        if (window.scrollY > 40) {
          nav.classList.add('bg-slate-50/90', 'border-b', 'border-slate-200/20');
          nav.classList.remove('bg-slate-50/70');
        } else {
          nav.classList.remove('bg-slate-50/90', 'border-b', 'border-slate-200/20');
          nav.classList.add('bg-slate-50/70');
        }
      };
      window.addEventListener('scroll', onNavScroll, { passive: true });
    }

    /* ── Mobile menu toggle ──────────────────────────────── */
    var menuBtn = document.querySelector('[data-menu-toggle]');
    var menu = document.getElementById('mobile-menu');
    var backdrop = document.querySelector('[data-menu-backdrop]');
    if (menuBtn && menu) {
      var setOpen = function (open) {
        menu.classList.toggle('hidden', !open);
        if (backdrop) backdrop.classList.toggle('hidden', !open);
        var icon = menuBtn.querySelector('.material-symbols-outlined');
        if (icon) icon.textContent = open ? 'close' : 'menu';
        menuBtn.setAttribute('aria-expanded', String(open));
      };
      menuBtn.addEventListener('click', function () {
        setOpen(menu.classList.contains('hidden'));
      });
      if (backdrop) backdrop.addEventListener('click', function () { setOpen(false); });
    }

    /* ── Scroll reveal ───────────────────────────────────── */
    var reveals = document.querySelectorAll('.sp-reveal');
    if (reveals.length) {
      if ('IntersectionObserver' in window) {
        var obs = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) {
              e.target.classList.add('visible');
              obs.unobserve(e.target);
            }
          });
        }, { threshold: 0.15 });
        reveals.forEach(function (el) { obs.observe(el); });
      } else {
        reveals.forEach(function (el) { el.classList.add('visible'); });
      }
    }

    /* ── Count-up stats ──────────────────────────────────── */
    var counters = document.querySelectorAll('[data-count]');
    counters.forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var suffix = el.getAttribute('data-suffix') || '';
      var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      var started = false;
      var run = function () {
        if (started) return;
        started = true;
        var start = null, duration = 1500;
        var step = function (ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / duration, 1);
          var ease = 1 - Math.pow(1 - p, 3);
          el.textContent = (ease * target).toFixed(decimals) + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };
      if ('IntersectionObserver' in window) {
        var o = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) { if (e.isIntersecting) { run(); o.disconnect(); } });
        }, { threshold: 0.3 });
        o.observe(el);
      } else { run(); }
    });

    /* ── Admin-view schedule cycling (landing "How it works") ── */
    var slots = document.querySelectorAll('[data-slot]');
    if (slots.length) {
      var active = 0;
      var apply = function () {
        slots.forEach(function (s, i) {
          var dot = s.querySelector('[data-slot-dot]');
          if (i === active) {
            s.classList.add('bg-primary', 'text-white');
            s.classList.remove('opacity-60');
            s.style.background = 'var(--color-primary)';
            s.style.color = '#fff';
            s.style.transform = 'scale(1.02)';
            s.style.boxShadow = '0 4px 20px rgba(0,66,40,0.25)';
            if (dot) dot.classList.remove('hidden');
          } else {
            s.classList.remove('bg-primary', 'text-white');
            s.classList.add('opacity-60');
            s.style.background = 'var(--color-surface-container)';
            s.style.color = '';
            s.style.transform = '';
            s.style.boxShadow = '';
            if (dot) dot.classList.add('hidden');
          }
        });
      };
      apply();
      setInterval(function () { active = (active + 1) % slots.length; apply(); }, 1800);
    }

    /* ── Smooth-scroll for in-page anchors ───────────────── */
    document.querySelectorAll('[data-scroll-to]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var t = document.getElementById(btn.getAttribute('data-scroll-to'));
        if (t) t.scrollIntoView({ behavior: 'smooth' });
      });
    });
  });
})();
