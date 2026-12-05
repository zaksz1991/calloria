/* CALLORIA / FLOORSHIFT 3D v8.15.1 — accessible Agent Desk navigation + composer. */
(() => {
  'use strict';
  const shell = document.querySelector('.desk-shell');
  const header = shell?.querySelector('.topbar');
  const brand = header?.querySelector('.brand');
  const nav = header?.querySelector('.topnav');
  if (!shell || !header || !brand || !nav) return;
  if (shell.dataset.calloriaAgentDeskMobileV8151 === 'ready') return;

  shell.dataset.calloriaAgentDeskMobileV8151 = 'ready';
  nav.id ||= 'calloria-agent-desk-navigation';

  const media = window.matchMedia('(max-width: 900px)');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'button outline calloria-agent-nav-toggle';
  toggle.textContent = 'Menu';
  toggle.setAttribute('aria-controls', nav.id);
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open navigation');
  brand.insertAdjacentElement('afterend', toggle);

  const dialog = document.querySelector('#new-item-dialog');
  const form = document.querySelector('#new-item-form');
  const status = document.querySelector('#new-item-status');
  const submit = form?.querySelector('button[type="submit"]');
  let composerFooter = null;

  function mountMobileComposer() {
    if (!media.matches || !dialog || !form || !submit) return;
    if (!composerFooter) {
      composerFooter = document.createElement('div');
      composerFooter.className = 'calloria-mobile-composer-footer';
      composerFooter.setAttribute('aria-label', 'Create interaction actions');
      dialog.append(composerFooter);
    }
    if (status && !composerFooter.contains(status)) composerFooter.append(status);
    if (!composerFooter.contains(submit)) {
      submit.setAttribute('form', form.id || 'new-item-form');
      composerFooter.append(submit);
    }
  }

  function restoreDesktopComposer() {
    if (!dialog || !form || !composerFooter) return;
    if (status) form.append(status);
    if (submit) {
      submit.removeAttribute('form');
      form.append(submit);
    }
    composerFooter.remove();
    composerFooter = null;
  }

  function setOpen(open, returnFocus = false) {
    const expanded = Boolean(open && media.matches);
    nav.hidden = media.matches && !expanded;
    nav.inert = media.matches && !expanded;
    nav.toggleAttribute('data-open', expanded);
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.setAttribute('aria-label', expanded ? 'Close navigation' : 'Open navigation');
    toggle.textContent = expanded ? 'Close' : 'Menu';
    if (returnFocus) toggle.focus();
  }

  function syncViewport() {
    if (media.matches) {
      toggle.hidden = false;
      setOpen(false);
      mountMobileComposer();
    } else {
      toggle.hidden = true;
      nav.hidden = false;
      nav.inert = false;
      nav.removeAttribute('data-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
      toggle.textContent = 'Menu';
      restoreDesktopComposer();
    }
  }

  toggle.addEventListener('click', () => {
    const opening = toggle.getAttribute('aria-expanded') !== 'true';
    setOpen(opening);
    if (opening) nav.querySelector('a, button:not([hidden])')?.focus({ preventScroll: true });
  });

  nav.addEventListener('click', event => {
    if (event.target.closest('a, button')) setOpen(false);
  });

  document.addEventListener('pointerdown', event => {
    if (media.matches && toggle.getAttribute('aria-expanded') === 'true'
      && !header.contains(event.target)) setOpen(false);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && media.matches && toggle.getAttribute('aria-expanded') === 'true') {
      event.preventDefault();
      setOpen(false, true);
    }
  });

  if (typeof media.addEventListener === 'function') media.addEventListener('change', syncViewport);
  else media.addListener(syncViewport);
  syncViewport();
})();
