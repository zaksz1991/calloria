/* CALLORIA / FLOORSHIFT 3D v8.14.3 — cross-page mobile header navigation repair. */
(() => {
  'use strict';

  const MOBILE_QUERY = '(max-width: 760px)';
  const HEADER_DRAWER_QUERY = '(max-width: 900px)';
  const mobileMedia = window.matchMedia(MOBILE_QUERY);
  const headerDrawerMedia = window.matchMedia(HEADER_DRAWER_QUERY);
  const PRIMARY_VIEWS = new Set(['overview', 'inbound', 'outbound', 'digital', 'crm']);
  const HEADER_NAV_SELECTORS = [
    'header nav', '.topnav', '.perf-nav', '.wfm-nav', '.care-nav',
    '.header-meta', '.desk-nav', '.page-nav', '.staff-nav'
  ].join(',');
  const route = (() => {
    const path = window.location.pathname.replace(/\/$/, '');
    return path ? path.split('/').pop().replace(/\.html?$/i, '') : 'index';
  })();

  const state = {
    route,
    auditEnabled: new URLSearchParams(location.search).get('mobileaudit') === '1',
    auditTimer: 0,
    keyboardTimer: 0
  };

  document.documentElement.dataset.calloriaRoute = route;
  document.documentElement.dataset.calloriaMobileLayer = '8.14.3';

  function setExpanded(sidebar, button, expanded) {
    sidebar.dataset.calloriaMobileExpanded = expanded ? 'true' : 'false';
    button.setAttribute('aria-expanded', String(expanded));
    button.setAttribute('aria-label', expanded ? 'Close all game navigation' : 'Open all game navigation');
    button.querySelector('.calloria-mobile-more-label').textContent = expanded ? 'Close' : 'More';
    button.querySelector('.calloria-mobile-more-icon').textContent = expanded ? '×' : '•••';
    const backdrop = document.querySelector('.calloria-mobile-drawer-backdrop');
    if (backdrop) backdrop.hidden = !expanded;
  }

  function installGameDock() {
    const root = document.querySelector('.app-shell.calloria-shell');
    const sidebar = root?.querySelector(':scope > .sidebar');
    if (!root || !sidebar || sidebar.dataset.calloriaMobileDock === 'installed') return;
    sidebar.dataset.calloriaMobileDock = 'installed';

    sidebar.querySelectorAll('.nav-item[data-view]').forEach(item => {
      const isPrimary = PRIMARY_VIEWS.has(item.dataset.view);
      item.dataset.calloriaMobilePrimary = isPrimary ? 'true' : 'false';
      if (!item.hasAttribute('aria-label')) {
        const label = item.querySelector(':scope > span:not(.nav-icon):not(.nav-count)')?.textContent?.trim();
        if (label) item.setAttribute('aria-label', label);
      }
    });

    const backdrop = document.createElement('button');
    backdrop.type = 'button';
    backdrop.className = 'calloria-mobile-drawer-backdrop';
    backdrop.setAttribute('aria-label', 'Close game navigation');
    backdrop.hidden = true;
    root.insertBefore(backdrop, sidebar);

    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'calloria-mobile-more';
    more.setAttribute('aria-expanded', 'false');
    more.setAttribute('aria-label', 'Open all game navigation');
    more.innerHTML = '<span class="calloria-mobile-more-icon" aria-hidden="true">•••</span><span class="calloria-mobile-more-label">More</span>';
    sidebar.appendChild(more);

    const close = () => setExpanded(sidebar, more, false);
    more.addEventListener('click', () => {
      const open = sidebar.dataset.calloriaMobileExpanded === 'true';
      setExpanded(sidebar, more, !open);
      if (!open) {
        const first = sidebar.querySelector('.nav-item:not([data-calloria-mobile-primary="true"])');
        first?.focus({ preventScroll: true });
      }
    });
    backdrop.addEventListener('click', close);
    sidebar.addEventListener('click', event => {
      if (event.target.closest('.nav-item')) close();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') close();
    });
    mobileMedia.addEventListener?.('change', event => {
      if (!event.matches) close();
    });
  }

  function installHeaderDrawers() {
    document.querySelectorAll(HEADER_NAV_SELECTORS).forEach((nav, index) => {
      if (nav.dataset.calloriaMobileMenu === 'true') return;
      const header = nav.closest('header');
      if (!header) return;
      nav.dataset.calloriaMobileMenu = 'true';
      nav.classList.add('calloria-mobile-route-nav');
      const id = nav.id || `calloria-mobile-route-nav-${index + 1}`;
      nav.id = id;
      header.dataset.calloriaMobileHeader = 'true';
      nav.setAttribute('aria-label', nav.getAttribute('aria-label') || 'Page navigation');
      nav.setAttribute('aria-hidden', String(headerDrawerMedia.matches));
      nav.dataset.calloriaMobileOpen = 'false';

      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'calloria-mobile-menu-toggle';
      toggle.setAttribute('aria-controls', id);
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open page navigation');
      toggle.innerHTML = '<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>';

      const brand = header.querySelector('.brand, .desk-brand, .care-brand, .perf-brand, .wfm-brand, .brand-lockup');
      if (brand?.parentElement === header) brand.insertAdjacentElement('afterend', toggle);
      else header.insertBefore(toggle, nav);

      const close = ({ restoreFocus = false } = {}) => {
        if (document.body.getAttribute('data-calloria-mobile-menu-open') === id) {
          document.body.removeAttribute('data-calloria-mobile-menu-open');
        }
        nav.dataset.calloriaMobileOpen = 'false';
        nav.setAttribute('aria-hidden', String(headerDrawerMedia.matches));
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open page navigation');
        if (restoreFocus && headerDrawerMedia.matches) toggle.focus({ preventScroll: true });
      };
      const open = () => {
        document.body.setAttribute('data-calloria-mobile-menu-open', id);
        nav.dataset.calloriaMobileOpen = 'true';
        nav.setAttribute('aria-hidden', 'false');
        toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', 'Close page navigation');
        requestAnimationFrame(() => nav.querySelector('a,button,[tabindex]:not([tabindex="-1"])')?.focus({ preventScroll: true }));
      };
      toggle.addEventListener('click', () => {
        if (document.body.getAttribute('data-calloria-mobile-menu-open') === id) close();
        else open();
      });
      nav.addEventListener('click', event => {
        if (event.target.closest('a,button')) close();
      });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && document.body.getAttribute('data-calloria-mobile-menu-open') === id) {
          close({ restoreFocus: true });
        }
      });
      document.addEventListener('click', event => {
        if (document.body.getAttribute('data-calloria-mobile-menu-open') !== id) return;
        if (!nav.contains(event.target) && !toggle.contains(event.target)) close();
      });
      headerDrawerMedia.addEventListener?.('change', event => {
        if (!event.matches) {
          close();
          nav.setAttribute('aria-hidden', 'false');
        } else {
          nav.setAttribute('aria-hidden', 'true');
        }
      });
    });
  }

  function installTableScrollRegions() {
    document.querySelectorAll('main table, .main-area table, .panel table').forEach(table => {
      if (table.closest('.table-wrap, .table-responsive, .table-container, .table-scroll, .calloria-mobile-table-scroll')) return;
      const parent = table.parentElement;
      if (!parent) return;
      const wrapper = document.createElement('div');
      wrapper.className = 'calloria-mobile-table-scroll';
      wrapper.setAttribute('role', 'region');
      wrapper.setAttribute('aria-label', 'Scrollable data table');
      wrapper.setAttribute('tabindex', '0');
      parent.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    });
  }

  function updateViewportMetrics() {
    const visual = window.visualViewport;
    const height = Math.round(visual?.height || window.innerHeight);
    const width = Math.round(visual?.width || window.innerWidth);
    const keyboardInset = Math.max(0, Math.round(window.innerHeight - height - (visual?.offsetTop || 0)));
    const root = document.documentElement;
    root.style.setProperty('--calloria-visual-height', `${height}px`);
    root.style.setProperty('--calloria-visual-width', `${width}px`);
    root.style.setProperty('--calloria-keyboard-inset', `${keyboardInset}px`);
    root.dataset.calloriaViewport = mobileMedia.matches ? 'phone' : (width <= 1024 ? 'tablet' : 'desktop');
    if (keyboardInset > 120) document.body.dataset.calloriaKeyboardOpen = 'true';
    else document.body.removeAttribute('data-calloria-keyboard-open');
  }

  function auditLayout() {
    const root = document.documentElement;
    const viewportWidth = Math.round(window.visualViewport?.width || window.innerWidth);
    const viewportHeight = Math.round(window.visualViewport?.height || window.innerHeight);
    const isScrollable = element => {
      let parent = element.parentElement;
      while (parent && parent !== document.body) {
        const style = getComputedStyle(parent);
        if (/(auto|scroll)/.test(`${style.overflowX} ${style.overflow}`) && parent.scrollWidth > parent.clientWidth + 2) return true;
        parent = parent.parentElement;
      }
      return false;
    };
    const offenders = [...document.body.querySelectorAll('*')]
      .filter(element => {
        if (element.closest('[data-overflow-audit-ignore], .calloria-mobile-audit-panel')) return false;
        const rect = element.getBoundingClientRect();
        if (rect.width < 1 || isScrollable(element)) return false;
        const style = getComputedStyle(element);
        if (style.position === 'fixed' && (rect.left >= viewportWidth || rect.right <= 0)) return false;
        return rect.left < -2 || rect.right > viewportWidth + 2;
      })
      .slice(0, 40)
      .map(element => {
        const rect = element.getBoundingClientRect();
        return {
          tag: element.tagName.toLowerCase(),
          id: element.id || '',
          className: typeof element.className === 'string' ? element.className.slice(0, 120) : '',
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width)
        };
      });
    const report = {
      version: '8.14.3',
      route: state.route,
      viewportWidth,
      viewportHeight,
      documentWidth: root.scrollWidth,
      horizontalOverflow: root.scrollWidth > viewportWidth + 2,
      orientation: viewportWidth >= viewportHeight ? 'landscape' : 'portrait',
      offenders
    };
    window.__CALLORIA_MOBILE_AUDIT__ = report;
    root.dataset.calloriaHorizontalOverflow = report.horizontalOverflow || offenders.length ? 'detected' : 'clear';
    return report;
  }

  function installAuditPanel() {
    if (!state.auditEnabled || document.querySelector('.calloria-mobile-audit-toggle')) return;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'calloria-mobile-audit-toggle';
    toggle.textContent = 'MOBILE QA';
    toggle.setAttribute('aria-expanded', 'false');

    const panel = document.createElement('section');
    panel.className = 'calloria-mobile-audit-panel';
    panel.hidden = true;
    panel.setAttribute('aria-label', 'Mobile layout audit');
    panel.innerHTML = '<strong>CALLORIA MOBILE LAYOUT AUDIT · v8.14.3</strong><pre></pre><button type="button" data-calloria-audit-refresh>Refresh report</button> <button type="button" data-calloria-audit-copy>Copy JSON</button>';
    const pre = panel.querySelector('pre');
    const refresh = () => {
      const report = auditLayout();
      pre.textContent = JSON.stringify(report, null, 2);
    };
    toggle.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      toggle.setAttribute('aria-expanded', String(!panel.hidden));
      if (!panel.hidden) refresh();
    });
    panel.querySelector('[data-calloria-audit-refresh]').addEventListener('click', refresh);
    panel.querySelector('[data-calloria-audit-copy]').addEventListener('click', async event => {
      refresh();
      const button = event.currentTarget;
      try {
        await navigator.clipboard.writeText(JSON.stringify(window.__CALLORIA_MOBILE_AUDIT__, null, 2));
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Copy unavailable';
      }
    });
    document.body.append(toggle, panel);
    refresh();
  }

  function scheduleAudit() {
    if (!state.auditEnabled || state.auditTimer) return;
    state.auditTimer = window.setTimeout(() => {
      state.auditTimer = 0;
      auditLayout();
      const panel = document.querySelector('.calloria-mobile-audit-panel:not([hidden])');
      if (panel) panel.querySelector('pre').textContent = JSON.stringify(window.__CALLORIA_MOBILE_AUDIT__, null, 2);
    }, 180);
  }

  function installObservers() {
    updateViewportMetrics();
    window.addEventListener('resize', updateViewportMetrics, { passive: true });
    window.addEventListener('orientationchange', () => setTimeout(updateViewportMetrics, 120), { passive: true });
    window.visualViewport?.addEventListener('resize', updateViewportMetrics, { passive: true });
    window.visualViewport?.addEventListener('scroll', updateViewportMetrics, { passive: true });

    // Newly rendered tables arrive after the initial page markup; wrap them without
    // changing their internal controls or application event handlers.
    const tableObserver = new MutationObserver(records => {
      let foundTable = false;
      for (const record of records) {
        for (const node of record.addedNodes || []) {
          if (node.nodeType !== 1) continue;
          if (node.matches?.('table') || node.querySelector?.('table')) { foundTable = true; break; }
        }
        if (foundTable) break;
      }
      if (foundTable) installTableScrollRegions();
    });
    tableObserver.observe(document.body, { childList: true, subtree: true });

    if (!state.auditEnabled) return;
    scheduleAudit();
    window.addEventListener('resize', scheduleAudit, { passive: true });
    window.addEventListener('orientationchange', () => setTimeout(scheduleAudit, 150), { passive: true });
    window.visualViewport?.addEventListener('resize', scheduleAudit, { passive: true });
    const observer = new MutationObserver(records => {
      const relevant = records.some(record =>
        !record.target.closest?.('.calloria-mobile-audit-panel, .calloria-mobile-audit-toggle'));
      if (relevant) scheduleAudit();
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
  }

  function init() {
    installGameDock();
    installHeaderDrawers();
    installTableScrollRegions();
    installObservers();
    installAuditPanel();
    document.documentElement.dataset.calloriaMobileFirst = '8.14.3';
    if (state.auditEnabled) auditLayout();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
