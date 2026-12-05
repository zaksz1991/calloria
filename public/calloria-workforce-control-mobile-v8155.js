/* CALLORIA / FLOORSHIFT 3D v8.15.5 — mobile Workforce Control behavior. */
(() => {
  'use strict';
  const init = () => {
    const topbar = document.querySelector('.wfm-topbar');
    const nav = document.querySelector('.wfm-nav');
    const brand = topbar?.querySelector('.wfm-brand');
    if (!topbar || !nav || !brand || topbar.dataset.wfmMobileEnhanced === 'true') return;
    topbar.dataset.wfmMobileEnhanced = 'true';
    nav.id ||= 'wfm-staff-navigation';

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'wfm-mobile-menu-toggle';
    toggle.id = 'wfm-mobile-menu-toggle';
    toggle.setAttribute('aria-controls', nav.id);
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open staff navigation');
    toggle.textContent = 'Menu';
    brand.insertAdjacentElement('afterend', toggle);

    const isCompact = () => window.matchMedia('(max-width: 760px)').matches;
    const closeNav = ({ restoreFocus = false } = {}) => {
      nav.classList.remove('is-mobile-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open staff navigation');
      toggle.textContent = 'Menu';
      if (restoreFocus && isCompact()) toggle.focus();
    };
    const openNav = () => {
      nav.classList.add('is-mobile-open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close staff navigation');
      toggle.textContent = 'Close';
      const firstLink = nav.querySelector('a,button:not([hidden])');
      firstLink?.focus({ preventScroll: true });
    };
    toggle.addEventListener('click', () => {
      if (nav.classList.contains('is-mobile-open')) closeNav({ restoreFocus: true });
      else openNav();
    });
    nav.addEventListener('click', event => {
      if (event.target.closest('a,button')) closeNav();
    });
    document.addEventListener('pointerdown', event => {
      if (isCompact() && nav.classList.contains('is-mobile-open') && !nav.contains(event.target) && !toggle.contains(event.target)) closeNav();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('is-mobile-open')) {
        event.preventDefault(); closeNav({ restoreFocus: true });
      }
    });
    const viewport = window.matchMedia('(min-width: 761px)');
    viewport.addEventListener?.('change', () => closeNav());

    // Preserve the table's native semantics while adding visible field names to
    // compact roster cards. renderTeam() replaces tbody rows after every refresh.
    const table = document.querySelector('#wfm-team-panel .table-wrap table');
    const tbody = table?.querySelector('tbody');
    if (table && tbody) {
      table.classList.add('wfm-roster-table');
      const applyLabels = () => {
        const labels = [...table.querySelectorAll('thead th')].map(cell => cell.textContent.trim());
        for (const row of tbody.querySelectorAll('tr')) {
          const cells = [...row.children].filter(node => node.tagName === 'TD');
          if (cells.length !== labels.length || cells.some(cell => cell.hasAttribute('colspan'))) {
            row.removeAttribute('data-roster-card');
            continue;
          }
          row.dataset.rosterCard = 'true';
          cells.forEach((cell, index) => cell.dataset.label = labels[index] || `Field ${index + 1}`);
        }
      };
      applyLabels();
      const observer = new MutationObserver(applyLabels);
      observer.observe(tbody, { childList: true, subtree: true });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
