/**
 * skills.js
 * Animated skill progress bars (about page) and
 * animated stat counters (index page).
 * Both are triggered by IntersectionObserver on first visibility.
 */

'use strict';

import { qsa, onceVisible, animateValue, prefersReducedMotion } from './utilities.js';

/* ─── Skill Bar Animation ─── */
function initSkillBars() {
  const fills = qsa('.skill-bar__fill');
  if (!fills.length) return;

  // Bail immediately for reduced-motion users — just show the bars fully set
  if (prefersReducedMotion()) {
    fills.forEach((fill) => {
      fill.style.width = (fill.dataset.width || 0) + '%';
    });
    return;
  }

  const observer = onceVisible(
    (entry) => {
      const fill    = entry.target;
      const target  = parseFloat(fill.dataset.width) || 0;
      // Animate from 0 → target over 1.2 s
      animateValue(0, target, 1200, (v) => {
        fill.style.width = v.toFixed(1) + '%';
      });
    },
    { threshold: 0.4 }
  );

  fills.forEach((fill) => {
    fill.style.width = '0%';
    observer.observe(fill);
  });
}

/* ─── Tooltip on skill bars (hover/focus) ─── */
function initSkillTooltips() {
  const items = qsa('.skill-bars__item');
  items.forEach((item) => {
    const name = item.querySelector('.skill-bar__name')?.textContent?.trim() || '';
    const pct  = item.querySelector('.skill-bar__pct')?.textContent?.trim()  || '';
    if (!name || !pct) return;

    item.setAttribute('title', `${name}: ${pct} proficiency`);

    // Custom tooltip element
    const tip = document.createElement('div');
    tip.className     = 'skill-tooltip';
    tip.textContent   = `${name} — ${pct}`;
    tip.setAttribute('role', 'tooltip');
    tip.id            = `tip-${name.replace(/\s+/g, '-').toLowerCase()}`;
    item.setAttribute('aria-describedby', tip.id);
    item.appendChild(tip);

    item.addEventListener('mouseenter', () => tip.classList.add('is-visible'));
    item.addEventListener('mouseleave', () => tip.classList.remove('is-visible'));
    item.addEventListener('focusin',    () => tip.classList.add('is-visible'));
    item.addEventListener('focusout',   () => tip.classList.remove('is-visible'));
  });
}

/* ─── Stat Counter Animation ─── */
function initStatCounters() {
  const numbers = qsa('.stat-item__number');
  if (!numbers.length) return;

  const observer = onceVisible(
    (entry) => {
      const el   = entry.target;
      const raw  = el.textContent.trim();
      // Parse numeric portion, preserve suffix (e.g. "+")
      const match = raw.match(/^([\d.]+)(.*)$/);
      if (!match) return;

      const target  = parseFloat(match[1]);
      const suffix  = match[2] || '';
      const isFloat = match[1].includes('.');
      const decimals = isFloat ? (match[1].split('.')[1] || '').length : 0;

      if (prefersReducedMotion()) {
        el.textContent = raw;
        return;
      }

      animateValue(0, target, 1800, (v) => {
        el.textContent = v.toFixed(decimals) + suffix;
      });
    },
    { threshold: 0.6 }
  );

  numbers.forEach((n) => observer.observe(n));
}

/* ─── Bootstrap ─── */
export function initSkills() {
  try {
    initSkillBars();
    initSkillTooltips();
    initStatCounters();
  } catch (err) {
    console.error('[skills] Initialisation error:', err);
  }
}
