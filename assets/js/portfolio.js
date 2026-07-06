/**
 * portfolio.js
 * Interactive project cards: category filter, search,
 * hover animations, and card entrance effects.
 */

'use strict';

import { qs, qsa, debounce, onceVisible, prefersReducedMotion } from './utilities.js';

/* ─── Category Filter ─── */
function initFilter() {
  const filterBar = qs('.filter-bar');
  const cards     = qsa('.card-grid .card, .card-grid > li');
  if (!filterBar || !cards.length) return;

  filterBar.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn--ghost');
    if (!btn) return;

    // Update active state
    qsa('.btn--ghost', filterBar).forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');

    const category = btn.dataset.filter || btn.textContent.trim().toLowerCase();

    cards.forEach((card) => {
      const meta = qs('.card__meta', card)?.textContent?.toLowerCase() || '';
      const tags = qsa('.tag', card).map((t) => t.textContent.toLowerCase()).join(' ');
      const text = (meta + ' ' + tags);
      const show = category === 'all' || text.includes(category);

      card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';

      if (show) {
        card.style.opacity   = '1';
        card.style.transform = '';
        card.removeAttribute('hidden');
        card.style.pointerEvents = '';
      } else {
        card.style.opacity   = '0';
        card.style.transform = 'scale(0.97)';
        // Use a timeout so the fade plays before hiding
        setTimeout(() => {
          if (!show) {
            card.setAttribute('hidden', '');
            card.style.pointerEvents = 'none';
          }
        }, 300);
      }
    });
  });
}

/* ─── Search ─── */
function initSearch() {
  const searchInput = qs('#project-search');
  if (!searchInput) return; // injected by this function below

  const cards = qsa('.card-grid .card');
  const noResults = qs('#no-results');

  const filter = debounce(() => {
    const query = searchInput.value.trim().toLowerCase();
    let visible = 0;

    cards.forEach((card) => {
      const text = card.textContent.toLowerCase();
      const match = !query || text.includes(query);
      card.style.display = match ? '' : 'none';
      if (match) visible++;
    });

    if (noResults) noResults.hidden = visible > 0;
  }, 200);

  searchInput.addEventListener('input', filter);
  searchInput.addEventListener('search', filter); // native clear button
}

/* ─── Inject Search Bar ─── */
function injectSearchBar() {
  const container = qs('#all .container, .section--alt .container');
  if (!container || qs('#project-search')) return; // already exists or wrong page

  const wrap = document.createElement('div');
  wrap.className = 'project-search-wrap';
  wrap.innerHTML = `
    <label class="visually-hidden" for="project-search">Search projects</label>
    <input type="search" id="project-search" class="project-search"
           placeholder="Search projects…" autocomplete="off"
           aria-label="Search projects" />
    <p id="no-results" class="no-results" hidden>No projects found.</p>`;
  container.insertBefore(wrap, container.firstElementChild);
}

/* ─── Card Entrance Animation ─── */
function initCardEntrance() {
  if (prefersReducedMotion()) return;
  const cards = qsa('.card');
  const observer = onceVisible(
    (entry) => entry.target.classList.add('card--visible'),
    { threshold: 0.1 }
  );
  cards.forEach((card) => {
    card.classList.add('card--hidden');
    observer.observe(card);
  });
}

/* ─── Bootstrap ─── */
export function initPortfolio() {
  try {
    injectSearchBar();
    initFilter();
    initSearch();
    initCardEntrance();
  } catch (err) {
    console.error('[portfolio] Initialisation error:', err);
  }
}
