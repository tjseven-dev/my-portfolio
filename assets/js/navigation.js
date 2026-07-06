/**
 * navigation.js
 * Handles: mobile hamburger, sticky/hide-on-scroll nav,
 * scroll-progress bar, and active-link detection.
 */

'use strict';

import { qs, qsa, throttle, debounce } from './utilities.js';

/* ─── Scroll Progress Bar ─── */
function initScrollProgress() {
  // Inject a thin progress bar at the very top of the page
  const bar = document.createElement('div');
  bar.id = 'scroll-progress-bar';
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-label', 'Page scroll progress');
  bar.setAttribute('aria-valuenow', '0');
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', '100');
  document.body.prepend(bar);

  const update = throttle(() => {
    const scrolled = window.scrollY;
    const total    = document.documentElement.scrollHeight - window.innerHeight;
    const pct      = total > 0 ? Math.round((scrolled / total) * 100) : 0;
    bar.style.setProperty('--progress', pct + '%');
    bar.setAttribute('aria-valuenow', pct);
  }, 16);

  window.addEventListener('scroll', update, { passive: true });
  update(); // initialise on load
}

/* ─── Sticky + Hide-on-scroll Nav ─── */
function initStickyNav() {
  const header = qs('.site-header');
  if (!header) return;

  let lastY   = 0;
  let ticking = false;

  const handler = () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const currentY = window.scrollY;

        // Add scrolled class when past hero
        header.classList.toggle('is-scrolled', currentY > 50);

        // Hide nav when scrolling down quickly, reveal when scrolling up
        if (currentY > lastY + 8 && currentY > 200) {
          header.classList.add('is-hidden');
        } else if (currentY < lastY - 4) {
          header.classList.remove('is-hidden');
        }

        lastY   = currentY;
        ticking = false;
      });
      ticking = true;
    }
  };

  window.addEventListener('scroll', handler, { passive: true });
}

/* ─── Mobile Hamburger ─── */
function initMobileNav() {
  const toggle = qs('.nav-toggle');
  const nav    = qs('#primary-nav');
  if (!toggle || !nav) return;

  // Remove any existing inline onclick handler
  toggle.onclick = null;

  const open  = () => {
    nav.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.classList.add('is-active');
    document.body.classList.add('nav-open');
    // Animate hamburger → X
    const spans = toggle.querySelectorAll('span');
    if (spans[0]) spans[0].style.transform = 'translateY(7px) rotate(45deg)';
    if (spans[1]) spans[1].style.opacity   = '0';
    if (spans[2]) spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
  };

  const close = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.classList.remove('is-active');
    document.body.classList.remove('nav-open');
    const spans = toggle.querySelectorAll('span');
    if (spans[0]) spans[0].style.transform = '';
    if (spans[1]) spans[1].style.opacity   = '';
    if (spans[2]) spans[2].style.transform = '';
  };

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.contains('is-open');
    isOpen ? close() : open();
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!toggle.contains(e.target) && !nav.contains(e.target)) close();
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      close();
      toggle.focus();
    }
  });

  // Close when a nav link is clicked (SPA-style behaviour)
  qsa('.nav-link', nav).forEach((link) => link.addEventListener('click', close));
}

/* ─── Active Link Detection ─── */
function initActiveLinks() {
  // On multi-page sites the active link is set server-side / in HTML.
  // This function also highlights anchors matching the current hash.
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  qsa('.nav-link').forEach((link) => {
    const href = link.getAttribute('href') || '';
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('nav-link--active');
      link.setAttribute('aria-current', 'page');
    }
  });
}

/* ─── Scroll-to-Top Button ─── */
function initScrollToTop() {
  const btn = document.createElement('button');
  btn.id            = 'scroll-to-top';
  btn.className     = 'scroll-to-top';
  btn.setAttribute('aria-label', 'Scroll back to top');
  btn.innerHTML     = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none"
    stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"
    aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>`;
  document.body.appendChild(btn);

  const toggle = throttle(() => {
    btn.classList.toggle('is-visible', window.scrollY > 400);
  }, 200);

  window.addEventListener('scroll', toggle, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ─── Page Loader ─── */
function initPageLoader() {
  const loader = document.createElement('div');
  loader.id        = 'page-loader';
  loader.className = 'page-loader';
  loader.setAttribute('aria-hidden', 'true');
  loader.innerHTML = `<div class="page-loader__ring"></div>`;
  document.body.prepend(loader);

  const hide = () => {
    loader.classList.add('page-loader--done');
    // Remove from DOM after transition
    loader.addEventListener('transitionend', () => loader.remove(), { once: true });
  };

  if (document.readyState === 'complete') {
    requestAnimationFrame(hide);
  } else {
    window.addEventListener('load', () => requestAnimationFrame(hide));
  }
}

/* ─── Bootstrap ─── */
export function initNavigation() {
  try {
    initPageLoader();
    initScrollProgress();
    initStickyNav();
    initMobileNav();
    initActiveLinks();
    initScrollToTop();
  } catch (err) {
    console.error('[navigation] Initialisation error:', err);
  }
}
