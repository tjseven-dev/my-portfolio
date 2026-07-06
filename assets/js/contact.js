/**
 * contact.js
 * Real-time form validation, character counter,
 * submission simulation with loading/success/error states,
 * and duplicate-submit prevention.
 */

'use strict';

import { qs, qsa } from './utilities.js';

/* ─── Validators ─── */
const validators = {
  'full-name': (v) => v.trim().length >= 2 ? null : 'Please enter your full name (at least 2 characters).',
  'email':     (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? null : 'Please enter a valid email address.',
  'mobile':    (v) => !v.trim() || /^[\d\s+\-().]{7,}$/.test(v.trim()) ? null : 'Please enter a valid phone number.',
  'subject':   ()  => null, // optional
  'message':   (v) => v.trim().length >= 10 ? null : 'Message must be at least 10 characters.',
};

/* ─── Show / clear field error ─── */
function setError(input, message) {
  const group = input.closest('.form-group');
  if (!group) return;

  let errEl = group.querySelector('.form-error');
  if (!errEl) {
    errEl           = document.createElement('p');
    errEl.className = 'form-error';
    errEl.setAttribute('aria-live', 'polite');
    errEl.id        = `err-${input.id}`;
    group.appendChild(errEl);
    input.setAttribute('aria-describedby', errEl.id);
  }

  if (message) {
    errEl.textContent = message;
    input.classList.add('is-invalid');
    input.classList.remove('is-valid');
    input.setAttribute('aria-invalid', 'true');
  } else {
    errEl.textContent = '';
    input.classList.remove('is-invalid');
    input.classList.add('is-valid');
    input.setAttribute('aria-invalid', 'false');
  }
}

/* ─── Real-time validation ─── */
function validateField(input) {
  const validate = validators[input.id || input.name];
  if (!validate) return true;
  const err = validate(input.value);
  setError(input, err);
  return !err;
}

/* ─── Character counter for textarea ─── */
function initCharCounter() {
  const textarea = qs('#message');
  if (!textarea) return;

  const MAX = 1000;
  textarea.setAttribute('maxlength', MAX);

  const counter           = document.createElement('p');
  counter.className       = 'char-counter';
  counter.setAttribute('aria-live', 'polite');
  counter.textContent     = `0 / ${MAX}`;

  textarea.parentElement.appendChild(counter);

  textarea.addEventListener('input', () => {
    const len = textarea.value.length;
    counter.textContent = `${len} / ${MAX}`;
    counter.classList.toggle('char-counter--warning', len > MAX * 0.85);
    counter.classList.toggle('char-counter--over',    len >= MAX);
  });
}

/* ─── Form status banner ─── */
function createStatusBanner(form) {
  const banner           = document.createElement('div');
  banner.className       = 'form-status';
  banner.setAttribute('role', 'alert');
  banner.setAttribute('aria-live', 'assertive');
  banner.hidden          = true;
  form.insertAdjacentElement('afterend', banner);
  return banner;
}

/* ─── Submit handler ─── */
function initForm() {
  const form = qs('form[action="/submit-contact"]');
  if (!form) return;

  const submitBtn  = qs('[type="submit"]', form);
  const inputs     = qsa('.form-input, .form-textarea', form);
  const banner     = createStatusBanner(form);

  // Attach real-time validation
  inputs.forEach((input) => {
    // Validate on blur (first-touch feedback)
    input.addEventListener('blur', () => validateField(input));
    // Validate on input (ongoing feedback after first blur)
    input.addEventListener('input', function onInput() {
      if (this.classList.contains('is-invalid') || this.classList.contains('is-valid')) {
        validateField(this);
      }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validate all fields
    const isValid = inputs.every((input) => validateField(input));
    if (!isValid) {
      // Focus first invalid field
      qs('.is-invalid', form)?.focus();
      return;
    }

    // Prevent duplicate submit
    if (submitBtn.disabled) return;
    submitBtn.disabled = true;

    // Loading state
    const originalText   = submitBtn.innerHTML;
    submitBtn.innerHTML  = `<span class="btn-spinner" aria-hidden="true"></span> Sending…`;
    banner.hidden        = true;

    try {
      // Simulate network request (replace with real fetch when backend is ready)
      await new Promise((resolve) => setTimeout(resolve, 1800));

      // Success state
      banner.className   = 'form-status form-status--success';
      banner.innerHTML   = `
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
             stroke="currentColor" stroke-width="2" stroke-linecap="round"
             stroke-linejoin="round" aria-hidden="true">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        <span>Thank you! Your message has been sent. I'll get back to you soon.</span>`;
      banner.hidden      = false;
      banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      // Reset form
      form.reset();
      inputs.forEach((input) => {
        input.classList.remove('is-valid', 'is-invalid');
        input.removeAttribute('aria-invalid');
      });
      qs('.char-counter')?.setAttribute('data-count', '0');

    } catch (err) {
      // Error state
      banner.className   = 'form-status form-status--error';
      banner.innerHTML   = `
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
             stroke="currentColor" stroke-width="2" stroke-linecap="round"
             stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <span>Something went wrong. Please try again or email directly at
          <a href="mailto:tumainimabamba@gmail.com">tumainimabamba@gmail.com</a>.
        </span>`;
      banner.hidden = false;
      console.error('[contact] Submission error:', err);

    } finally {
      // Restore button
      submitBtn.innerHTML = originalText;
      submitBtn.disabled  = false;
    }
  });
}

/* ─── Bootstrap ─── */
export function initContact() {
  try {
    initCharCounter();
    initForm();
  } catch (err) {
    console.error('[contact] Initialisation error:', err);
  }
}
