import '../calloria-mobile-navigation-v8176.css';
import '../calloria-mobile-nav-search-v8184.css';
import '../calloria-navigation-resilience-v8185.css';
import '../calloria-navigation-search-state-v8186.css';
import {
  filterNavigationDestinations,
  buildNavigationSearchStatus
} from './calloria-mobile-navigation-search-core-v8184.mjs';
import {
  normaliseNavigationInventory,
  hasNavigationInventoryChanged
} from './calloria-navigation-inventory-core-v8185.mjs';
import { buildNavigationEmptyState, shouldRestoreNavigationSearchFocus } from './calloria-navigation-search-state-core-v8186.mjs';
import { isolateModalBackground } from './calloria-mobile-modal-isolation-core-v8187.mjs';
import {
  getDialogFocusableElements,
  resolveDialogFocusTarget,
  shouldContainDialogFocus
} from './calloria-mobile-modal-focus-core-v8188.mjs';
import { createMobileNavigationPlan } from './calloria-mobile-navigation-core-v8176.mjs';

const sidebar = document.querySelector('.sidebar');
if (!sidebar) {
  console.warn('[CALLORIA mobile navigation] Existing sidebar was not found; enhancement was not mounted.');
} else {
  let sourceByView = new Map();
  let clonesByView = new Map();
  let plan = createMobileNavigationPlan([]);
  let inventory = [];

  const dock = document.createElement('nav');
  dock.className = 'calloria-mobile-dock';
  dock.setAttribute('aria-label', 'Primary navigation');

  const primarySlot = document.createElement('div');
  primarySlot.className = 'calloria-mobile-dock-items';
  primarySlot.dataset.calloriaPrimaryItems = '';
  dock.append(primarySlot);

  const moreButton = document.createElement('button');
  moreButton.className = 'calloria-mobile-more-trigger';
  moreButton.type = 'button';
  moreButton.dataset.calloriaMobileMore = '';
  moreButton.setAttribute('aria-controls', 'calloriaMobileMoreSheet');
  moreButton.setAttribute('aria-haspopup', 'dialog');
  moreButton.setAttribute('aria-expanded', 'false');
  moreButton.setAttribute('aria-label', 'Open more navigation');
  moreButton.innerHTML = '<span class="calloria-mobile-more-icon" aria-hidden="true">•••</span><span>More</span>';
  dock.append(moreButton);

  const backdrop = document.createElement('div');
  backdrop.className = 'calloria-mobile-more-backdrop';
  backdrop.hidden = true;
  backdrop.dataset.calloriaMobileBackdrop = '';

  const sheet = document.createElement('section');
  sheet.className = 'calloria-mobile-more-sheet';
  sheet.id = 'calloriaMobileMoreSheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-labelledby', 'calloriaMobileMoreTitle');
  sheet.setAttribute('tabindex', '-1');

  const sheetHeader = document.createElement('header');
  sheetHeader.className = 'calloria-mobile-more-header';
  sheetHeader.innerHTML = '<div><span class="calloria-mobile-more-eyebrow">CALLORIA WORKSPACE</span><h2 id="calloriaMobileMoreTitle">More destinations</h2><p>All work areas, tools and management spaces.</p></div>';

  const closeButton = document.createElement('button');
  closeButton.className = 'calloria-mobile-more-close';
  closeButton.type = 'button';
  closeButton.setAttribute('aria-label', 'Close navigation');
  closeButton.textContent = '×';
  closeButton.dataset.calloriaMobileClose = '';
  sheetHeader.append(closeButton);
  sheet.append(sheetHeader);

  const searchRegion = document.createElement('div');
  searchRegion.className = 'calloria-mobile-nav-search';
  searchRegion.setAttribute('role', 'search');
  searchRegion.setAttribute('aria-label', 'Find a workspace');
  const searchLabel = document.createElement('label');
  searchLabel.className = 'calloria-mobile-nav-search-label';
  searchLabel.htmlFor = 'calloriaMobileNavigationSearch';
  searchLabel.textContent = 'Find a workspace';
  const searchInput = document.createElement('input');
  searchInput.id = 'calloriaMobileNavigationSearch';
  searchInput.className = 'calloria-mobile-nav-search-input';
  searchInput.type = 'search';
  searchInput.autocomplete = 'off';
  searchInput.spellcheck = false;
  searchInput.placeholder = 'Search destinations';
  searchInput.setAttribute('aria-describedby', 'calloriaMobileNavigationSearchStatus');
  const searchStatus = document.createElement('p');
  searchStatus.id = 'calloriaMobileNavigationSearchStatus';
  searchStatus.className = 'calloria-mobile-nav-search-status';
  searchStatus.setAttribute('role', 'status');
  searchStatus.setAttribute('aria-live', 'polite');
  searchStatus.setAttribute('aria-atomic', 'true');
  searchRegion.append(searchLabel, searchInput, searchStatus);
  sheet.append(searchRegion);

  const groupsHost = document.createElement('div');
  groupsHost.className = 'calloria-mobile-more-groups';
  const emptyState = document.createElement('p');
  emptyState.className = 'calloria-mobile-nav-empty';
  emptyState.hidden = true;
  emptyState.textContent = 'No additional workspaces are currently available.';
  groupsHost.append(emptyState);
  sheet.append(groupsHost);

  function removeIds(element) {
    if (element.hasAttribute?.('id')) element.removeAttribute('id');
    element.querySelectorAll?.('[id]').forEach((node) => node.removeAttribute('id'));
    return element;
  }

  function isSourceAvailable(source) {
    if (!source) return false;
    for (let node = source; node && node !== sidebar; node = node.parentElement) {
      if (node.hidden || node.getAttribute('aria-hidden') === 'true') return false;
      try {
        const style = window.getComputedStyle(node);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
      } catch { /* Fall back to explicit hidden / aria-hidden state. */ }
    }
    return true;
  }

  function readSourceInventory() {
    const candidates = [...sidebar.querySelectorAll('.nav-item[data-view]')]
      .filter(isSourceAvailable);
    const rawRecords = candidates.map((source) => ({
      view: source.dataset.view,
      label: source.getAttribute('aria-label') || '',
      text: source.textContent || '',
      disabled: source.disabled,
      ariaDisabled: source.getAttribute('aria-disabled') === 'true',
      hidden: source.hidden,
      ariaHidden: source.getAttribute('aria-hidden') === 'true'
    }));
    const nextInventory = normaliseNavigationInventory(rawRecords);
    const nextByView = new Map();
    for (const source of candidates) {
      const view = typeof source.dataset.view === 'string' ? source.dataset.view.trim() : '';
      if (view && nextInventory.some((entry) => entry.view === view) && !nextByView.has(view)) {
        nextByView.set(view, source);
      }
    }
    return { nextInventory, nextByView };
  }

  function cloneNavigationButton(view, compact = false) {
    const source = sourceByView.get(view);
    if (!source) return null;
    const clone = removeIds(source.cloneNode(true));
    clone.type = 'button';
    clone.classList.add('calloria-mobile-nav-item');
    if (compact) clone.classList.add('calloria-mobile-nav-item-secondary');
    clone.dataset.view = view;
    clone.setAttribute('aria-label', source.getAttribute('aria-label') || source.textContent.trim());
    clone.dataset.calloriaMobileView = view;
    syncClone(source, clone);
    clonesByView.set(view, [...(clonesByView.get(view) || []), clone]);
    return clone;
  }

  function applyDestinationFilter() {
    const destinationButtons = [...groupsHost.querySelectorAll('.calloria-mobile-nav-item[data-view]')];
    const entries = destinationButtons.map((button) => ({
      view: button.dataset.view,
      label: button.getAttribute('aria-label') || '',
      text: button.textContent || ''
    }));
    const matchedViews = new Set(filterNavigationDestinations(entries, searchInput.value));
    const focusedDestination = document.activeElement instanceof HTMLElement
      && groupsHost.contains(document.activeElement)
      && document.activeElement.matches('.calloria-mobile-nav-item[data-view]')
      ? document.activeElement
      : null;
    for (const button of destinationButtons) {
      button.hidden = !matchedViews.has(button.dataset.view);
    }
    const groups = [...groupsHost.querySelectorAll('.calloria-mobile-more-group')];
    for (const group of groups) {
      group.hidden = !group.querySelector('.calloria-mobile-nav-item[data-view]:not([hidden])');
    }
    const emptyStateModel = buildNavigationEmptyState(
      matchedViews.size,
      destinationButtons.length,
      searchInput.value
    );
    emptyState.hidden = emptyStateModel.hidden;
    emptyState.textContent = emptyStateModel.text;
    if (focusedDestination && shouldRestoreNavigationSearchFocus(focusedDestination.dataset.view, matchedViews)) {
      searchInput.focus({ preventScroll: true });
    }
    searchStatus.textContent = buildNavigationSearchStatus(
      matchedViews.size,
      destinationButtons.length,
      searchInput.value
    );
  }

  function rebuildNavigationStructure(nextInventory, nextByView) {
    const activeClone = document.activeElement instanceof HTMLElement
      ? document.activeElement.closest('[data-calloria-mobile-view]')
      : null;
    const restoreView = activeClone?.dataset.calloriaMobileView || '';
    const wasFocusedInsideGroups = Boolean(activeClone && groupsHost.contains(activeClone));
    const wasFocusedInDock = Boolean(activeClone && primarySlot.contains(activeClone));

    inventory = nextInventory;
    sourceByView = nextByView;
    plan = createMobileNavigationPlan(inventory.map((entry) => entry.view));
    clonesByView = new Map();

    primarySlot.replaceChildren();
    groupsHost.replaceChildren(emptyState);

    for (const view of plan.primary) {
      const clone = cloneNavigationButton(view);
      if (clone) primarySlot.append(clone);
    }

    for (const group of plan.secondaryGroups) {
      const groupElement = document.createElement('section');
      groupElement.className = 'calloria-mobile-more-group';
      const heading = document.createElement('h3');
      heading.textContent = group.title;
      groupElement.append(heading);
      const items = document.createElement('div');
      items.className = 'calloria-mobile-more-items';
      for (const view of group.views) {
        const clone = cloneNavigationButton(view, true);
        if (clone) items.append(clone);
      }
      groupElement.append(items);
      groupsHost.append(groupElement);
    }

    emptyState.hidden = plan.secondary.length > 0;
    applyDestinationFilter();

    if ((wasFocusedInsideGroups || wasFocusedInDock) && restoreView) {
      const replacement = (clonesByView.get(restoreView) || []).find((button) => !button.hidden && !button.disabled);
      const fallback = wasFocusedInsideGroups ? searchInput : moreButton;
      (replacement || fallback).focus({ preventScroll: true });
    }
  }

  function syncClone(source, clone) {
    const secondary = clone.classList.contains('calloria-mobile-nav-item-secondary');
    clone.className = `${source.className} calloria-mobile-nav-item${secondary ? ' calloria-mobile-nav-item-secondary' : ''}`;
    clone.disabled = Boolean(source.disabled || source.getAttribute('aria-disabled') === 'true');
    if (source.getAttribute('aria-disabled') === 'true') clone.setAttribute('aria-disabled', 'true');
    else clone.removeAttribute('aria-disabled');
    clone.setAttribute('aria-label', source.getAttribute('aria-label') || source.textContent.trim());
    if (source.classList.contains('active')) clone.setAttribute('aria-current', 'page');
    else clone.removeAttribute('aria-current');
    while (clone.firstChild) clone.removeChild(clone.firstChild);
    for (const child of [...source.childNodes]) clone.append(child.cloneNode(true));
    removeIds(clone);
  }

  function syncNavigation() {
    const { nextInventory, nextByView } = readSourceInventory();
    const changed = hasNavigationInventoryChanged(inventory, nextInventory);
    if (changed || nextByView.size !== sourceByView.size) {
      rebuildNavigationStructure(nextInventory, nextByView);
    } else {
      inventory = nextInventory;
      sourceByView = nextByView;
      for (const [view, source] of sourceByView) {
        for (const clone of clonesByView.get(view) || []) syncClone(source, clone);
      }
      applyDestinationFilter();
    }

    const moreIsActive = plan.secondary.some((view) => sourceByView.get(view)?.classList.contains('active'));
    moreButton.classList.toggle('active', moreIsActive);
    if (moreIsActive) moreButton.setAttribute('aria-current', 'page');
    else moreButton.removeAttribute('aria-current');

    const suppressed = document.body.classList.contains('calloria-game-launch')
      || document.body.classList.contains('calloria-game-playing')
      || document.body.classList.contains('calloria-immersive')
      || document.body.classList.contains('calloria-assessment-mode');
    if (suppressed && !backdrop.hidden) closeMore(false);
    document.documentElement.dataset.calloriaNavigationInventory = String(inventory.length);
  }

  let syncQueued = false;
  function scheduleNavigationSync() {
    if (syncQueued) return;
    syncQueued = true;
    queueMicrotask(() => {
      syncQueued = false;
      syncNavigation();
    });
  }

  let lastDialogFocus = closeButton;
  let redirectingDialogFocus = false;

  sheet.addEventListener('focusin', (event) => {
    if (event.target instanceof HTMLElement && sheet.contains(event.target)) {
      lastDialogFocus = event.target;
    }
  });

  // aria-modal and a Tab key handler do not stop scripts or browser UI from
  // moving focus to a background control. Re-contain that focus immediately.
  document.addEventListener('focusin', (event) => {
    if (backdrop.hidden || redirectingDialogFocus || !shouldContainDialogFocus(sheet, event.target)) return;
    event.stopPropagation();
    const target = resolveDialogFocusTarget(sheet, lastDialogFocus) || closeButton;
    redirectingDialogFocus = true;
    try {
      target.focus({ preventScroll: true });
    } finally {
      redirectingDialogFocus = false;
    }
  }, true);

  function openMore() {
    if (!backdrop.hidden) return;
    focusBeforeOpen = document.activeElement;
    restoreFocusOnClose = true;
    // aria-modal alone does not prevent background keyboard or pointer interaction.
    // Isolate the application shell, the dock trigger and the live toast host while
    // keeping the modal sheet itself available to assistive technology.
    restoreBackgroundIsolation = isolateModalBackground([
      document.querySelector('.app-shell.calloria-shell'),
      document.querySelector('.calloria-skip-link'),
      dock,
      document.querySelector('#toastHost')
    ]);
    backdrop.hidden = false;
    document.body.classList.add('calloria-mobile-more-open');
    moreButton.setAttribute('aria-expanded', 'true');
    lastDialogFocus = closeButton;
    closeButton.focus({ preventScroll: true });
  }

  function closeMore(restoreFocus = true) {
    if (backdrop.hidden) return;
    backdrop.hidden = true;
    document.body.classList.remove('calloria-mobile-more-open');
    moreButton.setAttribute('aria-expanded', 'false');
    if (restoreBackgroundIsolation) {
      restoreBackgroundIsolation();
      restoreBackgroundIsolation = null;
    }
    if (restoreFocus && restoreFocusOnClose) {
      const target = focusBeforeOpen instanceof HTMLElement && focusBeforeOpen.isConnected
        ? focusBeforeOpen
        : moreButton;
      target.focus({ preventScroll: true });
    }
    lastDialogFocus = closeButton;
  }

  let focusBeforeOpen = null;
  let restoreFocusOnClose = true;
  searchInput.addEventListener('input', applyDestinationFilter);
  moreButton.addEventListener('click', () => {
    searchInput.value = '';
    applyDestinationFilter();
  });

  backdrop.append(sheet);
  document.body.append(dock, backdrop);

  const customerCare = sidebar.querySelector('.support-card');
  if (customerCare) {
    const support = removeIds(customerCare.cloneNode(true));
    support.classList.add('calloria-mobile-customer-care');
    support.setAttribute('aria-label', 'Open CALLORIA Customer Care');
    sheet.append(support);
  }

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    if (target.closest('[data-calloria-mobile-more]')) {
      event.preventDefault();
      openMore();
      return;
    }

    if (target.closest('[data-calloria-mobile-close]')) {
      event.preventDefault();
      closeMore(true);
      return;
    }

    if (target === backdrop) {
      closeMore(true);
      return;
    }

    const selectedView = backdrop.contains(target) ? target.closest('.nav-item[data-view]') : null;
    if (selectedView) {
      if (selectedView.disabled) return;
      closeMore(true);
      return;
    }

    if (backdrop.contains(target) && target.closest('a[href]')) closeMore(false);
  }, true);

  document.addEventListener('keydown', (event) => {
    if (backdrop.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMore(true);
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = getDialogFocusableElements(sheet);
    if (!focusable.length) {
      event.preventDefault();
      sheet.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!focusable.includes(document.activeElement)) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const sidebarObserver = new MutationObserver(scheduleNavigationSync);
  sidebarObserver.observe(sidebar, {
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'style', 'disabled', 'aria-disabled', 'aria-label', 'aria-hidden', 'hidden', 'data-view'],
    childList: true,
    characterData: true
  });

  const bodyObserver = new MutationObserver(scheduleNavigationSync);
  bodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

  const mobileQuery = window.matchMedia('(max-width: 760px)');
  mobileQuery.addEventListener?.('change', (event) => {
    if (!event.matches) closeMore(false);
  });

  document.body.classList.add('calloria-mobile-nav-ready');
  syncNavigation();

}
