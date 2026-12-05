import { buildGameplayLayoutRecoveryState } from './calloria-gameplay-layout-recovery-core-v8190.mjs';

const root = document.documentElement;
const worldPanel = document.querySelector('.world-panel');
const immersiveHud = document.querySelector('#immersiveHud');
const touchControls = document.querySelector('#touchControls');
const stationPanel = document.querySelector('#stationPanel');

function isVisible(element) {
  if (!element || element.hidden || element.getAttribute('aria-hidden') === 'true') return false;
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

function updateGameplayLayout() {
  const viewportHeight = window.visualViewport?.height || window.innerHeight || 1;
  const state = buildGameplayLayoutRecoveryState({
    viewportHeight,
    dockHeight: measureVisibleHeight(touchControls),
    stationPanelHeight: measureVisibleHeight(stationPanel),
    dockVisible: isVisible(touchControls),
    stationPanelVisible: isVisible(stationPanel)
  });

  // Set all variables unconditionally: hiding an overlay must clear its old gap.
  for (const [property, value] of Object.entries(state.css)) {
    root.style.setProperty(property, value);
  }
  root.dataset.calloriaGameplayDock = state.dockVisible ? 'visible' : 'hidden';
  root.dataset.calloriaGameplayStationPanel = state.stationPanelVisible ? 'visible' : 'hidden';
  if (worldPanel) {
    worldPanel.dataset.calloriaGameplayDock = root.dataset.calloriaGameplayDock;
    worldPanel.dataset.calloriaGameplayStationPanel = root.dataset.calloriaGameplayStationPanel;
  }
}

let queued = false;
function scheduleUpdate() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    updateGameplayLayout();
  });
}

window.addEventListener('resize', scheduleUpdate, { passive: true });
window.addEventListener('orientationchange', scheduleUpdate, { passive: true });
window.addEventListener('pageshow', scheduleUpdate, { passive: true });
window.addEventListener('fullscreenchange', scheduleUpdate, { passive: true });
document.addEventListener('visibilitychange', scheduleUpdate, { passive: true });
window.visualViewport?.addEventListener('resize', scheduleUpdate, { passive: true });
window.visualViewport?.addEventListener('scroll', scheduleUpdate, { passive: true });

if (typeof ResizeObserver === 'function') {
  const observer = new ResizeObserver(scheduleUpdate);
  if (worldPanel) observer.observe(worldPanel);
  if (immersiveHud) observer.observe(immersiveHud);
  if (touchControls) observer.observe(touchControls);
  if (stationPanel) observer.observe(stationPanel);
}

const stateObserver = new MutationObserver(scheduleUpdate);
if (document.body) {
  stateObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
}
for (const element of [immersiveHud, touchControls, stationPanel]) {
  if (element) {
    stateObserver.observe(element, {
      attributes: true,
      attributeFilter: ['class', 'hidden', 'style', 'aria-hidden']
    });
  }
}

updateGameplayLayout();
