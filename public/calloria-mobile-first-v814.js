/* CALLORIA / FLOORSHIFT 3D v8.14.0 — shared mobile interaction layer. */
(() => {
  'use strict';

  const MENU_SELECTORS = [
    'header nav', '.topnav', '.perf-nav', '.wfm-nav', '.care-nav', '.header-meta',
    '.desk-nav', '.page-nav', '.staff-nav'
  ].join(',');
  const MOBILE_QUERY = '(max-width: 900px)';
  const menuMedia = window.matchMedia(MOBILE_QUERY);

  function addMobileMenu(header, nav, index) {
    if (!header || !nav || nav.dataset.calloriaMobileMenu === 'true') return;

    nav.dataset.calloriaMobileMenu = 'true';
    const id = `calloria-mobile-nav-${index + 1}`;
    nav.id ||= id;
    nav.setAttribute('aria-label', nav.getAttribute('aria-label') || 'Page navigation');

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'calloria-mobile-menu-toggle';
    toggle.setAttribute('aria-controls', nav.id);
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation menu');
    toggle.innerHTML = '<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>';

    const brand = header.querySelector('a[aria-label*="home" i],a[aria-label*="return" i],.brand,.care-brand,.perf-brand,.wfm-brand,.game-brand');
    if (brand?.parentElement === header) brand.insertAdjacentElement('afterend', toggle);
    else header.insertBefore(toggle, nav);

    const close = () => {
      document.body.removeAttribute('data-calloria-mobile-menu-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation menu');
    };
    const open = () => {
      document.body.setAttribute('data-calloria-mobile-menu-open', nav.id);
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close navigation menu');
    };

    toggle.addEventListener('click', () => {
      const isOpen = document.body.getAttribute('data-calloria-mobile-menu-open') === nav.id;
      if (isOpen) close(); else open();
    });
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) close();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') close();
    });
    document.addEventListener('click', event => {
      if (document.body.getAttribute('data-calloria-mobile-menu-open') !== nav.id) return;
      if (!nav.contains(event.target) && !toggle.contains(event.target)) close();
    });
    menuMedia.addEventListener?.('change', event => {
      if (!event.matches) close();
    });
  }

  function installResponsiveNavigation() {
    document.querySelectorAll(MENU_SELECTORS).forEach((nav, index) => {
      const header = nav.closest('header');
      if (header) addMobileMenu(header, nav, index);
    });
  }

  function installTableOverflowSafety() {
    document.querySelectorAll('main table, .main-area table, .panel table').forEach(table => {
      if (table.closest('.calloria-mobile-table-scroll')) return;
      const wrapper = document.createElement('div');
      wrapper.className = 'calloria-mobile-table-scroll';
      wrapper.setAttribute('role', 'region');
      wrapper.setAttribute('aria-label', 'Scrollable table');
      wrapper.setAttribute('tabindex', '0');
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    });
  }

  function setViewportMetrics() {
    const viewport = window.visualViewport;
    const height = viewport?.height || window.innerHeight;
    document.documentElement.style.setProperty('--calloria-visual-height', `${Math.round(height)}px`);
    document.documentElement.dataset.calloriaViewport = menuMedia.matches ? 'compact' : 'wide';
  }

  function installOverflowAudit() {
    const root = document.documentElement;
    const run = () => {
      const viewportWidth = root.clientWidth;
      const offenders = [...document.querySelectorAll('body *')]
        .filter(element => {
          if (element.closest('[data-overflow-audit-ignore]')) return false;
          const style = getComputedStyle(element);
          if (style.position === 'fixed' && style.overflowX === 'auto') return false;
          const rect = element.getBoundingClientRect();
          return rect.width > 0 &&
            (rect.right > viewportWidth + 2 || rect.left < -2) &&
            style.position !== 'absolute' && style.position !== 'fixed';
        })
        .slice(0, 30)
        .map(element => ({
          tag: element.tagName.toLowerCase(),
          id: element.id || '',
          className: typeof element.className === 'string' ? element.className : '',
          left: Math.round(element.getBoundingClientRect().left),
          right: Math.round(element.getBoundingClientRect().right),
          width: Math.round(element.getBoundingClientRect().width)
        }));
      root.dataset.calloriaHorizontalOverflow = offenders.length ? 'detected' : 'clear';
      window.__CALLORIA_MOBILE_AUDIT__ = {
        viewportWidth,
        viewportHeight: Math.round(window.visualViewport?.height || window.innerHeight),
        documentWidth: root.scrollWidth,
        horizontalOverflow: root.scrollWidth > viewportWidth + 2,
        offenders
      };
    };
    let auditTimer = null;
    const schedule = () => {
      if (auditTimer !== null) return;
      auditTimer = window.setTimeout(() => { auditTimer = null; run(); }, 120);
    };
    schedule();
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('orientationchange', () => setTimeout(schedule, 150), { passive: true });
    window.visualViewport?.addEventListener('resize', schedule, { passive: true });
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
  }

  function init() {
    installResponsiveNavigation();
    installTableOverflowSafety();
    setViewportMetrics();
    installOverflowAudit();
    document.documentElement.dataset.calloriaMobileFirst = 'v8.14.0';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
