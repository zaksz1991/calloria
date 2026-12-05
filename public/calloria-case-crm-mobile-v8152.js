/* CALLORIA / FLOORSHIFT 3D v8.15.2 — Case Desk + Customer 360 mobile runtime. */
(() => {
  'use strict';

  const media = window.matchMedia('(max-width: 900px)');

  function mountNavigation({ shell, header, brand, nav, name }) {
    if (!shell || !header || !brand || !nav) return null;
    if (shell.dataset.calloriaWorkspaceNavV8152 === 'ready') return null;
    shell.dataset.calloriaWorkspaceNavV8152 = 'ready';
    nav.id ||= `${name}-navigation`;

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'calloria-workspace-nav-toggle';
    toggle.textContent = 'Menu';
    toggle.setAttribute('aria-controls', nav.id);
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    brand.insertAdjacentElement('afterend', toggle);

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

    function syncViewport() {
      if (media.matches) {
        toggle.hidden = false;
        setOpen(false);
      } else {
        toggle.hidden = true;
        nav.hidden = false;
        nav.inert = false;
        nav.removeAttribute('data-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open navigation');
        toggle.textContent = 'Menu';
      }
    }
    if (typeof media.addEventListener === 'function') media.addEventListener('change', syncViewport);
    else media.addListener(syncViewport);
    syncViewport();
    return { toggle, nav };
  }

  function initCaseDesk() {
    const shell = document.querySelector('.desk-shell');
    if (!shell) return;
    const header = shell.querySelector('.desk-header');
    const brand = header?.querySelector('.desk-brand');
    const nav = header?.querySelector('nav');
    mountNavigation({ shell, header, brand, nav, name: 'calloria-case-desk' });

    const caseList = document.querySelector('#case-list');
    const detail = document.querySelector('#case-detail-panel');
    if (!caseList || !detail) return;

    function ensureBackButton() {
      if (!media.matches || !shell.classList.contains('calloria-case-selected')) return;
      if (detail.querySelector('.calloria-case-mobile-back')) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'calloria-case-mobile-back';
      button.textContent = '← Back to case queue';
      button.setAttribute('aria-label', 'Return to the case queue');
      button.addEventListener('click', () => {
        shell.classList.remove('calloria-case-selected');
        requestAnimationFrame(() => {
          const selected = caseList.querySelector('.case-card.active');
          selected?.scrollIntoView({ block: 'nearest' });
          selected?.focus({ preventScroll: true });
        });
      });
      detail.prepend(button);
    }

    caseList.addEventListener('click', event => {
      if (!event.target.closest('.case-card')) return;
      if (media.matches) {
        shell.classList.add('calloria-case-selected');
        requestAnimationFrame(() => {
          ensureBackButton();
          detail.scrollIntoView({ block: 'start', behavior: 'instant' });
        });
      }
    });

    const resetToQueue = () => shell.classList.remove('calloria-case-selected');
    document.querySelector('#refresh-queue')?.addEventListener('click', resetToQueue, { capture: true });
    document.querySelector('#status-filter')?.addEventListener('change', resetToQueue, { capture: true });
    function syncSelectedCase() {
      if (media.matches && caseList.querySelector('.case-card.active') && detail.querySelector('.detail-header')) {
        shell.classList.add('calloria-case-selected');
        ensureBackButton();
      }
    }
    const observer = new MutationObserver(syncSelectedCase);
    observer.observe(detail, { childList: true, subtree: true });
    observer.observe(caseList, { childList: true, subtree: true });
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', () => {
        if (!media.matches) shell.classList.remove('calloria-case-selected');
        else syncSelectedCase();
      });
    }
  }

  function initCustomer360() {
    const shell = document.querySelector('.crm-shell');
    if (!shell) return;
    const header = shell.querySelector('.crm-header');
    const brand = header?.querySelector('.brand');
    const nav = header?.querySelector('nav');
    mountNavigation({ shell, header, brand, nav, name: 'calloria-customer-360' });

    const profile = document.querySelector('#profile-content');
    const sidebar = document.querySelector('.sidebar-card');
    if (!profile || !sidebar) return;

    function ensureBackButton() {
      if (profile.hidden || profile.querySelector('.calloria-customer-search-back')) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'calloria-customer-search-back';
      button.textContent = '← Back to customer search';
      button.setAttribute('aria-label', 'Return to customer search and results');
      button.addEventListener('click', () => {
        shell.classList.remove('calloria-customer-selected');
        requestAnimationFrame(() => {
          document.querySelector('#customer-search')?.focus({ preventScroll: true });
          sidebar.scrollIntoView({ block: 'start', behavior: 'instant' });
        });
      });
      profile.prepend(button);
    }

    const observer = new MutationObserver(() => {
      if (!profile.hidden) {
        shell.classList.add('calloria-customer-selected');
        ensureBackButton();
      }
    });
    observer.observe(profile, { attributes: true, attributeFilter: ['hidden'] });

    document.querySelector('#search-form')?.addEventListener('submit', () => {
      shell.classList.remove('calloria-customer-selected');
    }, { capture: true });
    if (!profile.hidden) {
      shell.classList.add('calloria-customer-selected');
      ensureBackButton();
    }
  }

  const page = document.currentScript?.dataset?.calloriaMobilePage
    || document.querySelector('[data-calloria-case-crm-mobile-v8152="runtime"]')?.dataset?.calloriaMobilePage
    || '';
  if (page === 'case-desk') initCaseDesk();
  else if (page === 'customer-360') initCustomer360();
})();
