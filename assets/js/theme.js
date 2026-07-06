/**
 * theme.js
 * Dark / Light mode toggle with:
 *  - localStorage persistence
 *  - System preference detection (prefers-color-scheme)
 *  - Smooth CSS-variable transition
 *  - Accessible toggle button injected into the nav
 */

'use strict';

import { qs, storage, prefersReducedMotion } from './utilities.js';

const STORAGE_KEY  = 'tm-theme';
const LIGHT_CLASS  = 'light-mode';

/* ─── Apply theme ─── */
function applyTheme(mode, animate = true) {
  const root = document.documentElement;

  if (!prefersReducedMotion() && animate) {
    root.style.setProperty('--theme-transition', 'background-color 0.4s ease, color 0.4s ease, border-color 0.4s ease');
    setTimeout(() => root.style.removeProperty('--theme-transition'), 450);
  }

  if (mode === 'light') {
    document.body.classList.add(LIGHT_CLASS);
  } else {
    document.body.classList.remove(LIGHT_CLASS);
  }

  // Update toggle button icon/label
  const btn = qs('#theme-toggle');
  if (btn) {
    btn.setAttribute('aria-label', mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
    btn.setAttribute('title',      mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
    btn.setAttribute('aria-pressed', mode === 'light' ? 'true' : 'false');
    const icon = qs('.theme-icon', btn);
    if (icon) icon.innerHTML = mode === 'light' ? moonIcon() : sunIcon();
  }
}

/* ─── SVG icons ─── */
function sunIcon() {
  return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
    aria-hidden="true">
    <circle cx="12" cy="12" r="5"/>
    <line x1="12" y1="1"  x2="12" y2="3"/>
    <line x1="12" y1="21" x2="12" y2="23"/>
    <line x1="4.22" y1="4.22"  x2="5.64" y2="5.64"/>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
    <line x1="1"  y1="12" x2="3"  y2="12"/>
    <line x1="21" y1="12" x2="23" y2="12"/>
    <line x1="4.22"  y1="19.78" x2="5.64"  y2="18.36"/>
    <line x1="18.36" y1="5.64"  x2="19.78" y2="4.22"/>
  </svg>`;
}

function moonIcon() {
  return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
    aria-hidden="true">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>`;
}

/* ─── Inject toggle button ─── */
function injectToggle(currentMode) {
  if (qs('#theme-toggle')) return; // already injected

  const btn       = document.createElement('button');
  btn.id          = 'theme-toggle';
  btn.className   = 'theme-toggle';
  btn.setAttribute('aria-label',   currentMode === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
  btn.setAttribute('title',        currentMode === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
  btn.setAttribute('aria-pressed', currentMode === 'light' ? 'true' : 'false');
  btn.innerHTML   = `<span class="theme-icon">${currentMode === 'light' ? moonIcon() : sunIcon()}</span>`;

  btn.addEventListener('click', () => {
    const next = document.body.classList.contains(LIGHT_CLASS) ? 'dark' : 'light';
    storage.set(STORAGE_KEY, next);
    applyTheme(next);
  });

  // Insert before the CTA nav link
  const navList = qs('.nav-list');
  if (navList) {
    const li       = document.createElement('li');
    li.appendChild(btn);
    navList.appendChild(li);
  }
}

/* ─── Bootstrap ─── */
export function initTheme() {
  try {
    // Determine initial theme
    const saved  = storage.get(STORAGE_KEY);
    const system = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    const mode   = saved ?? system;

    applyTheme(mode, false); // no animation on initial load
    injectToggle(mode);

    // Listen for OS-level theme changes
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
      if (!storage.get(STORAGE_KEY)) {
        applyTheme(e.matches ? 'light' : 'dark');
      }
    });
  } catch (err) {
    console.error('[theme] Initialisation error:', err);
  }
}
