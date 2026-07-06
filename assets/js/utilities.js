/**
 * utilities.js
 * Low-level helpers shared across every module.
 * No DOM side-effects — pure functions only.
 */

'use strict';

/* ─── Element selection ─── */

/**
 * Shorthand querySelector; returns null safely.
 * @param {string} selector
 * @param {Element|Document} [ctx=document]
 */
export const qs = (selector, ctx = document) => ctx.querySelector(selector);

/**
 * Shorthand querySelectorAll; always returns an Array.
 * @param {string} selector
 * @param {Element|Document} [ctx=document]
 */
export const qsa = (selector, ctx = document) =>
  Array.from(ctx.querySelectorAll(selector));

/* ─── Debounce / Throttle ─── */

/**
 * Returns a debounced version of fn that fires after `wait` ms of silence.
 * @param {Function} fn
 * @param {number} wait  milliseconds
 */
export function debounce(fn, wait = 200) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}

/**
 * Returns a throttled version of fn that fires at most once per `limit` ms.
 * @param {Function} fn
 * @param {number} limit  milliseconds
 */
export function throttle(fn, limit = 100) {
  let lastCall = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      fn.apply(this, args);
    }
  };
}

/* ─── Animation helpers ─── */

/**
 * Linear interpolation from a to b by t (0–1).
 */
export const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Clamps n between min and max.
 */
export const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

/**
 * Easing function: ease-out cubic.
 */
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

/**
 * Animates a numeric value from `from` to `to` over `duration` ms,
 * calling `onUpdate(value)` each frame and `onDone` when finished.
 * @param {number}   from
 * @param {number}   to
 * @param {number}   duration  ms
 * @param {Function} onUpdate  (currentValue: number) => void
 * @param {Function} [onDone]  () => void
 * @param {Function} [easing]  optional easing fn (t: 0–1) => 0–1
 */
export function animateValue(from, to, duration, onUpdate, onDone, easing = easeOutCubic) {
  const start = performance.now();
  function frame(now) {
    const elapsed = now - start;
    const t = clamp(elapsed / duration, 0, 1);
    onUpdate(lerp(from, to, easing(t)));
    if (t < 1) {
      requestAnimationFrame(frame);
    } else {
      onUpdate(to); // guarantee exact final value
      if (typeof onDone === 'function') onDone();
    }
  }
  requestAnimationFrame(frame);
}

/* ─── Intersection Observer factory ─── */

/**
 * Creates an IntersectionObserver that fires `callback` once per element
 * when it enters the viewport, then unobserves it.
 * @param {Function} callback  (entry: IntersectionObserverEntry) => void
 * @param {Object}   [options]
 */
export function onceVisible(callback, options = {}) {
  const defaults = { threshold: 0.15, rootMargin: '0px 0px -60px 0px' };
  return new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        callback(entry);
        observer.unobserve(entry.target);
      }
    });
  }, { ...defaults, ...options });
}

/* ─── Local Storage helpers ─── */

export const storage = {
  get(key, fallback = null) {
    try {
      const v = localStorage.getItem(key);
      return v !== null ? JSON.parse(v) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch { /* quota exceeded or private mode — silently ignore */ }
  },
};

/* ─── Reduced-motion check ─── */

/** Returns true if the user prefers reduced motion. */
export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─── Focus trap ─── */

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Traps keyboard focus inside `container`.
 * Returns a cleanup function that removes the listener.
 * @param {Element} container
 */
export function trapFocus(container) {
  const focusable = () => qsa(FOCUSABLE, container);
  function handler(e) {
    if (e.key !== 'Tab') return;
    const items = focusable();
    if (!items.length) return;
    const first = items[0];
    const last  = items[items.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
    }
  }
  container.addEventListener('keydown', handler);
  return () => container.removeEventListener('keydown', handler);
}
