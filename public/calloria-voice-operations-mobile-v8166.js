/* CALLORIA / FLOORSHIFT 3D v8.16.6 — Voice Operations mobile navigation + call-history labels. */
(() => {
  'use strict';

  const mobileQuery = window.matchMedia('(max-width: 760px)');
  const body = document.body;
  const shell = document.querySelector('.voice-shell');
  const topbar = document.querySelector('.topbar');
  const nav = document.querySelector('.top-links');
  const historyBody = document.getElementById('call-history');
  const historyTable = historyBody?.closest('table');
  if (!shell || !topbar || !nav) return;

  if (!nav.id) nav.id = 'voice-operations-navigation';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'voice-mobile-menu-toggle';
  toggle.textContent = 'Menu';
  toggle.setAttribute('aria-controls', nav.id);
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open Voice Operations navigation');
  topbar.insertBefore(toggle, nav);

  let wasMobile = null;
  function setOpen(open, restoreFocus = false) {
    const value = Boolean(open && mobileQuery.matches);
    body.classList.toggle('calloria-voice-nav-open', value);
    toggle.setAttribute('aria-expanded', String(value));
    toggle.setAttribute('aria-label', value ? 'Close Voice Operations navigation' : 'Open Voice Operations navigation');
    toggle.textContent = value ? 'Close' : 'Menu';
    nav.setAttribute('aria-hidden', String(mobileQuery.matches && !value));
    if ('inert' in HTMLElement.prototype) nav.inert = mobileQuery.matches && !value;
    if (restoreFocus) toggle.focus({ preventScroll: true });
  }
  function syncViewport() {
    const mobile = mobileQuery.matches;
    body.classList.toggle('calloria-voice-console-mobile', mobile);
    if (wasMobile !== null && wasMobile !== mobile) setOpen(false);
    wasMobile = mobile;
    setOpen(body.classList.contains('calloria-voice-nav-open'));
  }

  toggle.addEventListener('click', () => setOpen(!body.classList.contains('calloria-voice-nav-open')));
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a, button')) setOpen(false);
  });
  document.addEventListener('pointerdown', (event) => {
    if (mobileQuery.matches && body.classList.contains('calloria-voice-nav-open') && !topbar.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileQuery.matches && body.classList.contains('calloria-voice-nav-open')) {
      event.preventDefault();
      setOpen(false, true);
    }
  });
  if (typeof mobileQuery.addEventListener === 'function') mobileQuery.addEventListener('change', syncViewport);
  else mobileQuery.addListener(syncViewport);

  // The original workbench replaces call-history tbody rows after every refresh.
  // Apply labels from the actual table headings so responsive cards remain readable.
  function labelCallHistory() {
    if (!historyBody || !historyTable) return;
    const labels = [...historyTable.querySelectorAll('thead th')].map((node) => node.textContent.trim());
    [...historyBody.querySelectorAll('tr')].forEach((row) => {
      const cells = [...row.children].filter((node) => node.tagName === 'TD');
      cells.forEach((cell, index) => {
        if (cell.hasAttribute('colspan')) {
          cell.removeAttribute('data-label');
          return;
        }
        if (labels[index]) cell.dataset.label = labels[index];
      });
    });
  }
  labelCallHistory();
  if (historyBody && typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver(labelCallHistory);
    observer.observe(historyBody, { childList: true, subtree: true });
  }

  syncViewport();
})();
