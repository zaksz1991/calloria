import '../calloria-gameplay-mobile-v8189.css';
import { buildGameplayViewportState } from './calloria-gameplay-mobile-core-v8189.mjs';

const root = document.documentElement;
const worldPanel = document.querySelector('.world-panel');
const touchControls = document.querySelector('#touchControls');
const stationPanel = document.querySelector('#stationPanel');
const media = window.matchMedia?.('(pointer: coarse)');

function visibleHeight(element) {
  if (!element || element.hidden || element.classList.contains('hidden')) return 0;
  const rect = element.getBoundingClientRect?.();
  return rect && Number.isFinite(rect.height) ? Math.max(0, rect.height) : 0;
}

function updateGameplayViewport() {
  const state = buildGameplayViewportState({
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    visualViewport: window.visualViewport
  }, {
    coarsePointer: Boolean(media?.matches),
    maxTouchPoints: navigator.maxTouchPoints || 0
  });

  root.dataset.calloriaGameplayViewport = state.mode;
  for (const [property, value] of Object.entries(state.css)) root.style.setProperty(property, value);

  const dockHeight = visibleHeight(touchControls);
  const panelHeight = visibleHeight(stationPanel);
  if (dockHeight) root.style.setProperty('--calloria-gameplay-touch-dock-height', `${Math.ceil(dockHeight)}px`);
  if (panelHeight) root.style.setProperty('--calloria-gameplay-station-panel-height', `${Math.ceil(panelHeight)}px`);
  else root.style.setProperty('--calloria-gameplay-station-panel-height', '0px');
  if (worldPanel) worldPanel.dataset.calloriaGameplayViewport = state.mode;
}

let queued = false;
function scheduleUpdate() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    updateGameplayViewport();
  });
}

window.addEventListener('resize', scheduleUpdate, { passive: true });
window.addEventListener('orientationchange', scheduleUpdate, { passive: true });
window.visualViewport?.addEventListener('resize', scheduleUpdate, { passive: true });
window.visualViewport?.addEventListener('scroll', scheduleUpdate, { passive: true });
media?.addEventListener?.('change', scheduleUpdate);

if (typeof ResizeObserver === 'function') {
  const observer = new ResizeObserver(scheduleUpdate);
  if (worldPanel) observer.observe(worldPanel);
  if (touchControls) observer.observe(touchControls);
  if (stationPanel) observer.observe(stationPanel);
}

const stateObserver = new MutationObserver(scheduleUpdate);
stateObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
for (const element of [touchControls, stationPanel]) {
  if (element) stateObserver.observe(element, { attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
}

updateGameplayViewport();
