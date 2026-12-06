import { buildGameplayLayoutRecoveryState } from './calloria-gameplay-layout-recovery-core-v8190.mjs';
import { buildGameplayKeyboardState, isGameplayEditableTarget } from './calloria-gameplay-keyboard-core-v8191.mjs';

const root = document.documentElement;
const worldPanel = document.querySelector('.world-panel');
const immersiveHud = document.querySelector('#immersiveHud');
const touchControls = document.querySelector('#touchControls');
const stationPanel = document.querySelector('#stationPanel');
const touchMedia = window.matchMedia?.('(pointer: coarse)');
let referenceViewportHeight = 0;
let keyboardWasOpen = false;
let lastOrientation = getOrientationKey();
let queued = false;

function getOrientationKey() {
  return window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
}

function isTouchDevice() {
  return Boolean(touchMedia?.matches || navigator.maxTouchPoints > 0 || window.innerWidth <= 760);
}

function isVisible(element) {
  if (!element || element.hidden || element.getAttribute('aria-hidden') === 'true') return false;
  if (element.inert || element.closest?.('[inert]')) return false;
  if (element.classList?.contains('hidden')) return false;
  const style = window.getComputedStyle?.(element);
  if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
  return true;
}

function measureVisibleHeight(element) {
  if (!isVisible(element)) return 0;
  const rect = element.getBoundingClientRect?.();
  return rect && Number.isFinite(rect.height) ? Math.max(0, rect.height) : 0;
}

function readKeyboardState() {
  const visualHeight = window.visualViewport?.height || window.innerHeight || 1;
  const layoutHeight = Math.max(
    Number(document.documentElement.clientHeight) || 0,
    Number(window.innerHeight) || 0,
    Number(visualHeight) || 0,
    Number(referenceViewportHeight) || 0
  );
  const active = document.activeElement;
  const activeEditable = Boolean(stationPanel && active && stationPanel.contains(active) && isGameplayEditableTarget(active));
  const virtualKeyboardHeight = Number(navigator.virtualKeyboard?.boundingRect?.height) || 0;

  const keyboard = buildGameplayKeyboardState({
    touchDevice: isTouchDevice(),
    referenceViewportHeight: referenceViewportHeight || layoutHeight,
    visualViewportHeight: visualHeight,
    virtualKeyboardHeight,
    activeEditable,
    previouslyOpen: keyboardWasOpen
  });
  keyboardWasOpen = keyboard.open;

  // Keep the last unobscured height while the on-screen keyboard is open.
  // Refresh it after keyboard dismissal, orientation changes or normal resize.
  const orientation = getOrientationKey();
  if (orientation !== lastOrientation) {
    lastOrientation = orientation;
    referenceViewportHeight = layoutHeight;
  } else if (!keyboard.open && !activeEditable) {
    referenceViewportHeight = Math.max(visualHeight, Number(window.innerHeight) || 0, Number(document.documentElement.clientHeight) || 0);
  } else if (!referenceViewportHeight) {
    referenceViewportHeight = layoutHeight;
  }

  return keyboard;
}

function scrollFocusedFieldIntoView() {
  if (!stationPanel || !isVisible(stationPanel)) return;
  const active = document.activeElement;
  if (!active || !stationPanel.contains(active) || !isGameplayEditableTarget(active)) return;

  const panelRect = stationPanel.getBoundingClientRect();
  const fieldRect = active.getBoundingClientRect();
  const inset = 14;
  if (fieldRect.bottom > panelRect.bottom - inset) {
    stationPanel.scrollTop += fieldRect.bottom - panelRect.bottom + inset;
  } else if (fieldRect.top < panelRect.top + inset) {
    stationPanel.scrollTop -= panelRect.top + inset - fieldRect.top;
  }
}

function updateGameplayLayout() {
  const keyboard = readKeyboardState();
  const viewportHeight = keyboard.availableHeight || window.visualViewport?.height || window.innerHeight || 1;
  const dockVisible = !keyboard.open && isVisible(touchControls);
  const state = buildGameplayLayoutRecoveryState({
    viewportHeight,
    dockHeight: dockVisible ? measureVisibleHeight(touchControls) : 0,
    stationPanelHeight: measureVisibleHeight(stationPanel),
    dockVisible,
    stationPanelVisible: isVisible(stationPanel)
  });

  for (const [property, value] of Object.entries(state.css)) root.style.setProperty(property, value);
  for (const [property, value] of Object.entries(keyboard.css)) root.style.setProperty(property, value);
  root.dataset.calloriaGameplayKeyboard = keyboard.open ? 'open' : 'closed';
  root.dataset.calloriaGameplayDock = state.dockVisible ? 'visible' : 'hidden';
  root.dataset.calloriaGameplayStationPanel = state.stationPanelVisible ? 'visible' : 'hidden';
  if (worldPanel) {
    worldPanel.dataset.calloriaGameplayDock = root.dataset.calloriaGameplayDock;
    worldPanel.dataset.calloriaGameplayStationPanel = root.dataset.calloriaGameplayStationPanel;
    worldPanel.dataset.calloriaGameplayKeyboard = root.dataset.calloriaGameplayKeyboard;
  }

  if (keyboard.open) requestAnimationFrame(scrollFocusedFieldIntoView);
}

function scheduleUpdate() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    updateGameplayLayout();
  });
}

function resetViewportBaseline() {
  keyboardWasOpen = false;
  referenceViewportHeight = Math.max(
    Number(window.innerHeight) || 0,
    Number(document.documentElement.clientHeight) || 0,
    Number(window.visualViewport?.height) || 0
  );
  lastOrientation = getOrientationKey();
  scheduleUpdate();
}

window.addEventListener('resize', scheduleUpdate, { passive: true });
window.addEventListener('orientationchange', resetViewportBaseline, { passive: true });
window.addEventListener('pageshow', resetViewportBaseline, { passive: true });
window.addEventListener('fullscreenchange', scheduleUpdate, { passive: true });
document.addEventListener('visibilitychange', scheduleUpdate, { passive: true });
document.addEventListener('focusin', scheduleUpdate, true);
document.addEventListener('focusout', scheduleUpdate, true);
window.visualViewport?.addEventListener('resize', scheduleUpdate, { passive: true });
window.visualViewport?.addEventListener('scroll', scheduleUpdate, { passive: true });
touchMedia?.addEventListener?.('change', scheduleUpdate);

if (typeof ResizeObserver === 'function') {
  const observer = new ResizeObserver(scheduleUpdate);
  if (worldPanel) observer.observe(worldPanel);
  if (immersiveHud) observer.observe(immersiveHud);
  if (touchControls) observer.observe(touchControls);
  if (stationPanel) observer.observe(stationPanel);
}

const stateObserver = new MutationObserver(scheduleUpdate);
if (document.body) stateObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
for (const element of [immersiveHud, touchControls, stationPanel]) {
  if (element) {
    stateObserver.observe(element, {
      attributes: true,
      attributeFilter: ['class', 'hidden', 'style', 'aria-hidden', 'inert']
    });
  }
}

resetViewportBaseline();
