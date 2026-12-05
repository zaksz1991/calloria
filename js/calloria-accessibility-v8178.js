import './calloria-accessibility-v8178.css';
import {
  buildPageAnnouncement,
  chooseContentTarget,
  shouldAnnounceView,
  normaliseAccessibleLabel
} from './calloria-accessibility-core-v8178.mjs';

const doc = document;
const body = doc.body;
const viewRoot = doc.querySelector('#viewRoot');
const mainArea = doc.querySelector('.main-area');
const launchScreen = doc.querySelector('#gameLaunchScreen');

if (body) {
  doc.documentElement.classList.add('calloria-a11y-ready');

  // Native anchor navigation remains available; this adds a consistent keyboard entry point.
  if (!doc.querySelector('.calloria-skip-link')) {
    const skip = doc.createElement('a');
    skip.className = 'calloria-skip-link';
    skip.href = '#viewRoot';
    skip.textContent = 'Skip to main content';
    skip.addEventListener('click', (event) => {
      const visible = (element) => Boolean(element && element.getClientRects().length
        && getComputedStyle(element).visibility !== 'hidden'
        && getComputedStyle(element).display !== 'none');
      const selector = chooseContentTarget({
        viewRootVisible: visible(viewRoot),
        launchScreenVisible: visible(launchScreen),
        mainVisible: visible(mainArea)
      });
      const target = selector ? doc.querySelector(selector) : null;
      if (!target) return;
      event.preventDefault();
      if (!target.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) {
        target.setAttribute('tabindex', '-1');
      }
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      if (target.id) history.replaceState(null, '', `#${target.id}`);
    });
    body.prepend(skip);
  }

  // A single concise status node announces view changes without moving focus.
  let live = doc.getElementById('calloriaA11yLive');
  if (!live) {
    live = doc.createElement('div');
    live.id = 'calloriaA11yLive';
    live.className = 'calloria-a11y-live-region';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-atomic', 'true');
    body.append(live);
  }

  if (viewRoot && mainArea && !viewRoot.hasAttribute('aria-label')) {
    viewRoot.setAttribute('aria-label', 'Current workspace content');
  }

  let lastAnnouncement = '';
  let announceTimer = 0;
  function announceCurrentView() {
    if (!shouldAnnounceView({
      bodyClasses: [...body.classList],
      hasViewRoot: Boolean(viewRoot)
    })) return;

    const active = doc.querySelector('.sidebar .nav-item.active');
    const activeLabel = normaliseAccessibleLabel(active?.getAttribute('aria-label') || active?.textContent || '');
    const headingElement = viewRoot?.querySelector('h1, h2, [role="heading"]');
    const heading = normaliseAccessibleLabel(headingElement?.textContent || '');
    const message = buildPageAnnouncement({ activeLabel, heading });
    if (!message || message === lastAnnouncement) return;
    lastAnnouncement = message;
    live.textContent = '';
    window.setTimeout(() => { live.textContent = message; }, 35);
  }

  function scheduleAnnouncement() {
    window.clearTimeout(announceTimer);
    announceTimer = window.setTimeout(announceCurrentView, 180);
  }

  if (viewRoot) {
    const viewObserver = new MutationObserver(scheduleAnnouncement);
    viewObserver.observe(viewRoot, { subtree: true, childList: true, characterData: true });
  }

  const sidebar = doc.querySelector('.sidebar');
  if (sidebar) {
    const navObserver = new MutationObserver(scheduleAnnouncement);
    navObserver.observe(sidebar, { subtree: true, attributes: true, attributeFilter: ['class', 'aria-label'], childList: true, characterData: true });
  }

  body.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target?.closest('.nav-item[data-view], [data-calloria-mobile-view]')) return;
    scheduleAnnouncement();
  }, true);

  body.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    // Existing dialogs own Escape behaviour. This listener intentionally does not intercept it.
    scheduleAnnouncement();
  }, true);
}
