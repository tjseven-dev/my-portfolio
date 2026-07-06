/**
 * slider.js
 * Full-featured carousel for the graphics design showcase on projects.html.
 * Features: auto-play, prev/next, dot pagination, keyboard nav,
 * touch/swipe, progress bar, counter, and a fullscreen lightbox.
 *
 * Replaces and supersedes the inline carousel script in projects.html.
 */

'use strict';

import { qs, qsa, prefersReducedMotion } from './utilities.js';

/* ─── Lightbox ─── */
function createLightbox() {
  const lb = document.createElement('div');
  lb.id              = 'lightbox';
  lb.className       = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Image preview');
  lb.setAttribute('tabindex', '-1');
  lb.innerHTML = `
    <button class="lightbox__close" aria-label="Close preview">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none"
           stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    </button>
    <div class="lightbox__img-wrap">
      <img class="lightbox__img" src="" alt="" />
    </div>
    <div class="lightbox__caption"></div>
    <button class="lightbox__nav lightbox__nav--prev" aria-label="Previous image">&#8592;</button>
    <button class="lightbox__nav lightbox__nav--next" aria-label="Next image">&#8594;</button>`;
  document.body.appendChild(lb);
  return lb;
}

/* ─── Main Carousel ─── */
export function initSlider() {
  const track    = qs('#carousel-track');
  if (!track) return; // not on projects page

  try {
    const wrapper  = qs('.carousel__track-wrapper');
    const prevBtn  = qs('#carousel-prev');
    const nextBtn  = qs('#carousel-next');
    const dotsWrap = qs('#carousel-dots');
    const counter  = qs('#carousel-counter');
    const progBar  = qs('#carousel-progress');
    const progEl   = progBar?.parentElement;

    const slides   = qsa('.carousel__slide', track);
    const total    = slides.length;
    if (!total) return;

    let current    = 0;
    let autoTimer  = null;
    const INTERVAL = 5000;
    const EASING   = prefersReducedMotion() ? 'none' : '600ms cubic-bezier(0.4, 0, 0.2, 1)';

    if (!prefersReducedMotion()) {
      track.style.transition = `transform ${EASING}`;
    }

    /* ── Dot builder ── */
    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = `carousel__dot${i === 0 ? ' is-active' : ''}`;
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `Slide ${i + 1} of ${total}`);
        dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        dot.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(dot);
      });
    }

    /* ── UI updater ── */
    function updateUI() {
      // Translate track
      track.style.transform = `translateX(-${current * 100}%)`;

      // Counter
      if (counter) counter.textContent = `${current + 1} / ${total}`;

      // Progress bar
      const pct = Math.round(((current + 1) / total) * 100);
      if (progBar) progBar.style.width = pct + '%';
      if (progEl)  progEl.setAttribute('aria-valuenow', pct);

      // Dots
      qsa('.carousel__dot', dotsWrap).forEach((dot, i) => {
        dot.classList.toggle('is-active', i === current);
        dot.setAttribute('aria-selected', i === current ? 'true' : 'false');
      });

      // ARIA on slides
      slides.forEach((slide, i) => {
        slide.setAttribute('aria-hidden', i !== current ? 'true' : 'false');
        slide.setAttribute('tabindex', i === current ? '0' : '-1');
      });
    }

    /* ── Navigate ── */
    function goTo(index) {
      current = ((index % total) + total) % total;
      updateUI();
      resetAuto();
    }

    function prev() { goTo(current - 1); }
    function next() { goTo(current + 1); }

    /* ── Auto-play ── */
    function resetAuto() {
      clearInterval(autoTimer);
      autoTimer = setInterval(next, INTERVAL);
    }

    /* ── Controls ── */
    prevBtn?.addEventListener('click', prev);
    nextBtn?.addEventListener('click', next);

    /* ── Keyboard ── */
    document.addEventListener('keydown', (e) => {
      // Only when carousel is in view
      if (!wrapper) return;
      const rect = wrapper.getBoundingClientRect();
      const inViewport = rect.top < window.innerHeight && rect.bottom > 0;
      if (!inViewport) return;

      if (e.key === 'ArrowLeft')  { e.preventDefault(); prev(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    });

    /* ── Touch / Swipe ── */
    let touchStartX = 0;
    let touchStartY = 0;
    let isDragging  = false;

    track.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      isDragging  = false;
    }, { passive: true });

    track.addEventListener('touchmove', (e) => {
      const dx = Math.abs(e.touches[0].clientX - touchStartX);
      const dy = Math.abs(e.touches[0].clientY - touchStartY);
      if (dx > dy && dx > 5) isDragging = true;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      if (!isDragging) return;
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) goTo(current + (diff > 0 ? 1 : -1));
    });

    /* ── Pause on hover/focus ── */
    const carousel = qs('.carousel');
    carousel?.addEventListener('mouseenter', () => clearInterval(autoTimer));
    carousel?.addEventListener('mouseleave', resetAuto);
    carousel?.addEventListener('focusin',    () => clearInterval(autoTimer));
    carousel?.addEventListener('focusout',   resetAuto);

    /* ── Lightbox ── */
    const lb         = createLightbox();
    const lbImg      = qs('.lightbox__img', lb);
    const lbCaption  = qs('.lightbox__caption', lb);
    const lbClose    = qs('.lightbox__close', lb);
    const lbPrev     = qs('.lightbox__nav--prev', lb);
    const lbNext     = qs('.lightbox__nav--next', lb);

    let lbOpen = false;
    let releaseFocus = null;

    // Collect all slide images
    const slideImages = slides.map((slide) => {
      const img  = qs('img', slide);
      const title = qs('.carousel__title', slide)?.textContent?.trim() || '';
      return { src: img?.src || '', alt: img?.alt || title, caption: title };
    });

    function openLightbox(index) {
      const item = slideImages[index];
      lbImg.src         = item.src;
      lbImg.alt         = item.alt;
      lbCaption.textContent = item.caption;
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.classList.add('lightbox-open');
      lbOpen = true;

      // Focus management
      requestAnimationFrame(() => {
        lbClose.focus();
      });
    }

    function closeLightbox() {
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('lightbox-open');
      lbOpen = false;
      // Return focus to current carousel slide
      slides[current]?.focus();
    }

    function lbGoTo(dir) {
      const idx  = ((current + dir) + total) % total;
      goTo(idx);
      openLightbox(idx);
    }

    // Open lightbox on clicking a slide visual
    slides.forEach((slide, i) => {
      const visual = qs('.carousel__visual', slide);
      if (!visual) return;
      visual.setAttribute('role', 'button');
      visual.setAttribute('tabindex', '0');
      visual.setAttribute('aria-label', `View ${slideImages[i]?.caption || 'image'} fullscreen`);
      visual.style.cursor = 'zoom-in';

      const handler = () => { goTo(i); openLightbox(i); };
      visual.addEventListener('click',   handler);
      visual.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handler(); }});
    });

    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', () => lbGoTo(-1));
    lbNext.addEventListener('click', () => lbGoTo(1));

    lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });

    document.addEventListener('keydown', (e) => {
      if (!lbOpen) return;
      if (e.key === 'Escape')     { e.preventDefault(); closeLightbox(); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); lbGoTo(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); lbGoTo(1); }
    });

    /* ── Lazy-load slide images ── */
    if ('IntersectionObserver' in window) {
      const lazyObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = qs('img', entry.target);
            if (img?.dataset.src) {
              img.src = img.dataset.src;
              delete img.dataset.src;
            }
            lazyObs.unobserve(entry.target);
          }
        });
      }, { rootMargin: '200px' });
      slides.forEach((s) => lazyObs.observe(s));
    }

    /* ── Init ── */
    updateUI();
    resetAuto();

  } catch (err) {
    console.error('[slider] Initialisation error:', err);
  }
}
