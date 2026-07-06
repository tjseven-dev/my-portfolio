/**
 * animations.js
 * Scroll-triggered reveal animations for sections, cards,
 * timeline items, and any element with data-animate="*".
 * Uses IntersectionObserver with reduced-motion support.
 */

'use strict';

import { qsa, onceVisible, prefersReducedMotion } from './utilities.js';

/* ─── Reveal on scroll ─── */

/**
 * Adds .reveal class to elements so CSS can do the heavy lifting.
 * Elements get staggered delays when inside a grid/list.
 */
function initRevealAnimations() {
  if (prefersReducedMotion()) return;

  // Everything that should animate in
  const SELECTORS = [
    '.section-title',
    '.section-divider',
    '.card',
    '.edu-card',
    '.timeline__item',
    '.skill-pill',
    '.stat-item',
    '.connect-item',
    '.hero__badge',
    '.hero__greeting',
    '.hero__title',
    '.hero__description',
    '.hero__actions',
    '.hero__photo-col',
    '.carousel',
    '.carousel__progress',
  ].join(', ');

  const elements = qsa(SELECTORS);

  elements.forEach((el) => {
    // Don't double-decorate
    if (el.dataset.reveal) return;
    el.dataset.reveal = 'pending';
    el.classList.add('reveal');
  });

  const observer = onceVisible(
    (entry) => {
      entry.target.classList.add('reveal--visible');
      entry.target.dataset.reveal = 'done';
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ─── Stagger children inside containers ─── */
function initStaggeredChildren() {
  if (prefersReducedMotion()) return;

  const containers = qsa('.card-grid, .skill-bars, .connect-list, .edu-list');

  containers.forEach((container) => {
    const children = Array.from(container.children);
    children.forEach((child, i) => {
      // Apply increasing delay so items fan in left-to-right / top-to-bottom
      child.style.transitionDelay = `${i * 80}ms`;
    });
  });
}

/* ─── Button ripple effect ─── */
function initRipple() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn, .nav-link--cta, .carousel__btn');
    if (!btn) return;

    const rect   = btn.getBoundingClientRect();
    const size   = Math.max(rect.width, rect.height) * 2;
    const x      = e.clientX - rect.left - size / 2;
    const y      = e.clientY - rect.top  - size / 2;

    const ripple       = document.createElement('span');
    ripple.className   = 'ripple';
    ripple.style.cssText = `
      width:${size}px; height:${size}px;
      left:${x}px; top:${y}px;
    `;

    // Ensure button is relatively positioned
    const pos = getComputedStyle(btn).position;
    if (pos === 'static') btn.style.position = 'relative';
    btn.style.overflow = 'hidden';

    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  });
}

/* ─── Section entrance via IntersectionObserver ─── */
function initSectionReveal() {
  if (prefersReducedMotion()) return;

  const sections = qsa('.section, .hero, .stats-row, .showcase, .resume-cta');

  const observer = onceVisible(
    (entry) => entry.target.classList.add('section--revealed'),
    { threshold: 0.05 }
  );

  sections.forEach((s) => {
    s.classList.add('section--reveal');
    observer.observe(s);
  });
}

/* ─── Bootstrap ─── */
export function initAnimations() {
  try {
    initRevealAnimations();
    initStaggeredChildren();
    initRipple();
    initSectionReveal();
  } catch (err) {
    console.error('[animations] Initialisation error:', err);
  }
}
