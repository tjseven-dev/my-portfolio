/**
 * hero.js
 * Typing effect for .hero__role, scroll indicator,
 * entrance animations, and photo-frame hover glow.
 */

'use strict';

import { qs, prefersReducedMotion } from './utilities.js';

/* ─── Typing / Role Rotator ─── */
const ROLES = [
  'Broadcast Engineer',
  'Multimedia Designer',
  'Graphics Designer',
  'IT Specialist',
  'Web Developer',
  'Content Creator',
];

function initTypingEffect() {
  const el = qs('.hero__role');
  if (!el) return;

  // Store the original text as first role (already shown by CSS)
  // We'll manage the text ourselves; remove the CSS ::after cursor
  // by adding a class and appending our own span cursor.
  el.classList.add('js-typing');
  const cursor = document.createElement('span');
  cursor.className     = 'typing-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.textContent   = '|';
  el.appendChild(cursor);

  if (prefersReducedMotion()) {
    // Just show the first role statically
    el.childNodes[0].textContent = ROLES[0];
    return;
  }

  let roleIndex = 0;
  let charIndex = 0;
  let deleting  = false;
  let paused    = false;

  const SPEED_TYPE   = 60;   // ms per character typed
  const SPEED_DELETE = 35;   // ms per character deleted
  const PAUSE_AFTER  = 2200; // ms pause at end of word
  const PAUSE_EMPTY  = 400;  // ms pause at empty string

  // Text node before cursor
  let textNode = document.createTextNode(ROLES[0]);
  el.insertBefore(textNode, cursor);
  // Remove the existing text content that CSS rendered
  // (hero__role used to hold text inline — clear it)
  el.childNodes[0].textContent = '';

  function type() {
    if (paused) return;

    const currentRole = ROLES[roleIndex];

    if (!deleting) {
      charIndex++;
      textNode.textContent = currentRole.slice(0, charIndex);

      if (charIndex === currentRole.length) {
        // Finished typing — pause then delete
        paused = true;
        setTimeout(() => { paused = false; deleting = true; tick(); }, PAUSE_AFTER);
        return;
      }
    } else {
      charIndex--;
      textNode.textContent = currentRole.slice(0, charIndex);

      if (charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % ROLES.length;
        paused = true;
        setTimeout(() => { paused = false; tick(); }, PAUSE_EMPTY);
        return;
      }
    }
    tick();
  }

  function tick() {
    const delay = deleting ? SPEED_DELETE : SPEED_TYPE;
    setTimeout(type, delay);
  }

  // Start after initial paint
  setTimeout(tick, 800);
}

/* ─── Scroll Indicator ─── */
function initScrollIndicator() {
  const hero = qs('.hero:not(.page-hero)');
  if (!hero) return;

  const indicator = document.createElement('a');
  indicator.className   = 'scroll-indicator';
  indicator.href        = '#';
  indicator.setAttribute('aria-label', 'Scroll down to explore');
  indicator.innerHTML   = `
    <span class="scroll-indicator__text">Scroll</span>
    <span class="scroll-indicator__arrow" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none"
           stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="6 9 12 15 18 9"/>
      </svg>
    </span>`;

  indicator.addEventListener('click', (e) => {
    e.preventDefault();
    const next = hero.nextElementSibling;
    if (next) next.scrollIntoView({ behavior: 'smooth' });
  });

  hero.appendChild(indicator);

  // Hide when user scrolls past the hero
  const observer = new IntersectionObserver(
    ([entry]) => indicator.classList.toggle('is-hidden', !entry.isIntersecting),
    { threshold: 0.3 }
  );
  observer.observe(hero);
}

/* ─── Hero Entrance Animation ─── */
function initHeroEntrance() {
  const hero = qs('.hero');
  if (!hero || prefersReducedMotion()) return;

  const items = [
    qs('.hero__badge', hero),
    qs('.hero__greeting', hero),
    qs('.hero__title', hero),
    qs('.hero__role', hero),
    qs('.hero__description', hero),
    qs('.hero__actions', hero),
  ].filter(Boolean);

  items.forEach((el, i) => {
    el.style.opacity   = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = `opacity 0.6s ease ${i * 0.1}s, transform 0.6s ease ${i * 0.1}s`;
  });

  // Trigger on next frame after styles applied
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      items.forEach((el) => {
        el.style.opacity   = '';
        el.style.transform = '';
      });
    });
  });
}

/* ─── Photo Frame Parallax ─── */
function initPhotoParallax() {
  const frame = qs('.hero__photo-frame');
  if (!frame || prefersReducedMotion()) return;

  const hero = qs('.hero');
  if (!hero) return;

  let animId = null;
  let targetX = 0, targetY = 0;
  let currentX = 0, currentY = 0;

  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;
    // Max offset ±8px
    targetX = ((e.clientX - cx) / rect.width)  * 14;
    targetY = ((e.clientY - cy) / rect.height) * 10;

    if (!animId) animId = requestAnimationFrame(animate);
  });

  hero.addEventListener('mouseleave', () => {
    targetX = 0;
    targetY = 0;
    if (!animId) animId = requestAnimationFrame(animate);
  });

  function animate() {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    frame.style.transform = `translate(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px)`;

    const done = Math.abs(targetX - currentX) < 0.05 && Math.abs(targetY - currentY) < 0.05;
    if (!done) {
      animId = requestAnimationFrame(animate);
    } else {
      animId = null;
    }
  }
}

/* ─── Bootstrap ─── */
export function initHero() {
  try {
    initTypingEffect();
    initScrollIndicator();
    initHeroEntrance();
    initPhotoParallax();
  } catch (err) {
    console.error('[hero] Initialisation error:', err);
  }
}
