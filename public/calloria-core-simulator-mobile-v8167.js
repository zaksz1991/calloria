/** CALLORIA v8.16.7 — mobile-first core game navigation and 3D HUD support. */
(() => {
  'use strict';

  const MOBILE_QUERY = '(max-width: 760px)';
  const state = { open: false, trigger: null, sidebar: null, backdrop: null, media: null };

  function isMobile() { return Boolean(state.media?.matches); }
  function hiddenByGameState() {
    const body = document.body;
    return body.classList.contains('calloria-game-launch') ||
      body.classList.contains('calloria-game-playing') ||
      body.classList.contains('calloria-immersive');
  }
  function focusFirstNavItem() {
    const first = state.sidebar?.querySelector('.nav-item:not([disabled])');
    first?.focus({ preventScroll: true });
  }
  function closeMenu(restoreFocus = false) {
    if (!state.open) return;
    state.open = false;
    document.body.classList.remove('calloria-core-mobile-menu-open');
    state.trigger?.setAttribute('aria-expanded', 'false');
    state.trigger?.setAttribute('aria-label', 'Open game navigation');
    if (state.backdrop) { state.backdrop.setAttribute('aria-hidden', 'true'); state.backdrop.hidden = true; }
    if (restoreFocus && isMobile() && !hiddenByGameState()) state.trigger?.focus({ preventScroll: true });
  }
  function openMenu() {
    if (!isMobile() || hiddenByGameState() || !state.sidebar || !state.trigger) return;
    state.open = true;
    document.body.classList.add('calloria-core-mobile-menu-open');
    state.trigger.setAttribute('aria-expanded', 'true');
    state.trigger.setAttribute('aria-label', 'Close game navigation');
    state.backdrop.hidden = false;
    state.backdrop.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(focusFirstNavItem);
  }
  function toggleMenu() { state.open ? closeMenu(false) : openMenu(); }

  function init() {
    const topbar = document.querySelector('.topbar');
    state.sidebar = document.querySelector('.sidebar');
    if (!topbar || !state.sidebar || document.querySelector('.core-mobile-menu-toggle')) return;

    state.media = window.matchMedia(MOBILE_QUERY);
    state.sidebar.id ||= 'calloriaGameNavigation';
    state.sidebar.setAttribute('aria-label', 'Game navigation');

    const stationPanel = document.querySelector('#stationPanel');
    if (stationPanel) {
      const syncStationPanelState = () => {
        document.body.classList.toggle('calloria-station-panel-open', !stationPanel.classList.contains('hidden'));
      };
      const stationPanelObserver = new MutationObserver(syncStationPanelState);
      stationPanelObserver.observe(stationPanel, { attributes: true, attributeFilter: ['class'] });
      syncStationPanelState();
    }

    const brand = topbar.querySelector('.brand-lockup');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'core-mobile-menu-toggle';
    trigger.setAttribute('aria-controls', state.sidebar.id);
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-label', 'Open game navigation');
    trigger.innerHTML = '<span aria-hidden="true">☰</span><b>MENU</b>';
    state.trigger = trigger;
    if (brand?.nextSibling) topbar.insertBefore(trigger, brand.nextSibling);
    else topbar.append(trigger);

    const backdrop = document.createElement('button');
    backdrop.type = 'button';
    backdrop.className = 'core-mobile-menu-backdrop';
    backdrop.setAttribute('aria-label', 'Close game navigation');
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.hidden = true;
    document.body.append(backdrop);
    state.backdrop = backdrop;

    trigger.addEventListener('click', toggleMenu);
    backdrop.addEventListener('click', () => closeMenu(true));
    state.sidebar.addEventListener('click', (event) => {
      const item = event.target.closest('.nav-item');
      if (item && isMobile()) window.setTimeout(() => closeMenu(false), 0);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && state.open) {
        event.preventDefault();
        closeMenu(true);
      }
    });
    state.media.addEventListener?.('change', (event) => {
      if (!event.matches) closeMenu(false);
    });
    window.addEventListener('calloria:world-immersive', (event) => {
      if (event?.detail?.active) closeMenu(false);
    });

    const bodyObserver = new MutationObserver(() => {
      if (hiddenByGameState()) closeMenu(false);
    });
    bodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('pointerdown', (event) => {
      if (!state.open) return;
      if (state.sidebar.contains(event.target) || state.trigger.contains(event.target) || state.backdrop.contains(event.target)) return;
      closeMenu(false);
    });

    document.body.classList.add('calloria-core-simulator-mobile-ready');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
