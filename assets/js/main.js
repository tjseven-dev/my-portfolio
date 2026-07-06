/**
 * main.js
 * Entry point — orchestrates all module initialisation.
 * Each module is lazy-loaded only when its required elements exist.
 *
 * Load order:
 *  1. Theme (no flash of wrong theme)
 *  2. Navigation (always needed)
 *  3. Animations (always useful)
 *  4. Hero (index only)
 *  5. Slider (projects only)
 *  6. Skills (about + index)
 *  7. Portfolio (projects only)
 *  8. Contact (contact only)
 */

'use strict';

import { initTheme }      from './theme.js';
import { initNavigation } from './navigation.js';
import { initAnimations } from './animations.js';
import { initHero }       from './hero.js';
import { initSlider }     from './slider.js';
import { initSkills }     from './skills.js';
import { initPortfolio }  from './portfolio.js';
import { initContact }    from './contact.js';

/* ─── Guard: only run module if target element exists ─── */
function when(selector, fn) {
  if (document.querySelector(selector)) fn();
}

/* ─── Run ─── */
function boot() {
  // Theme must run first to avoid flash
  initTheme();

  // Always active on every page
  initNavigation();
  initAnimations();

  // Page-specific modules
  when('.hero:not(.page-hero)',   initHero);
  when('#carousel-track',        initSlider);
  when('.skill-bar__fill',       initSkills);
  when('.stat-item__number',     initSkills); // also runs counters
  when('.card-grid',             initPortfolio);
  when('form[action="/submit-contact"]', initContact);
}

// Run after DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
