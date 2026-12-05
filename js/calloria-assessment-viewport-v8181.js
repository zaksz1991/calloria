/* CALLORIA v8.18.1 — assessment action-rail / virtual-keyboard coordination.
   Measures the existing action rail and visual viewport without changing
   answer state, recruitment flow, or navigation. */
(() => {
  const root = document.getElementById('viewRoot');
  const body = document.body;
  if (!root || !body) return;

  const mobileQuery = window.matchMedia?.('(max-width: 760px)');
  const visualViewport = window.visualViewport || null;
  let frame = 0;
  let observedRail = null;
  let railObserver = null;

  const isMobile = () => mobileQuery ? mobileQuery.matches : window.innerWidth <= 760;
  const isAssessment = () => body.classList.contains('calloria-mobile-assessment-ready');

  function clearMeasurements() {
    root.style.removeProperty('--calloria-assessment-action-rail-height');
    root.style.removeProperty('--calloria-assessment-keyboard-inset');
    root.style.removeProperty('--calloria-assessment-scroll-clearance');
    root.removeAttribute('data-calloria-assessment-keyboard-open');
    if (observedRail) observedRail = null;
    railObserver?.disconnect();
  }

  function bindRail(rail) {
    if (rail === observedRail) return;
    observedRail = rail;
    railObserver?.disconnect();
    if (rail && typeof ResizeObserver === 'function') {
      railObserver = new ResizeObserver(scheduleMeasure);
      railObserver.observe(rail);
    }
  }

  function measure() {
    frame = 0;
    if (!isAssessment() || !isMobile()) {
      clearMeasurements();
      return;
    }

    const rail = root.querySelector('.calloria-assessment-actions');
    bindRail(rail);

    let railHeight = 0;
    if (rail && !rail.hidden && rail.getAttribute('aria-hidden') !== 'true') {
      const railStyle = window.getComputedStyle(rail);
      const railRect = rail.getBoundingClientRect();
      if (railStyle.display !== 'none' && railStyle.visibility !== 'hidden'
        && (railStyle.position === 'sticky' || railStyle.position === 'fixed')
        && railRect.height > 0) {
        railHeight = Math.ceil(railRect.height);
      }
    }

    let keyboardInset = 0;
    if (visualViewport && Number.isFinite(visualViewport.height)) {
      const rawInset = window.innerHeight - (visualViewport.height + (visualViewport.offsetTop || 0));
      // Ignore small browser-chrome fluctuations; a mobile keyboard normally
      // reduces the visual viewport by substantially more than this threshold.
      if (rawInset > 96) keyboardInset = Math.min(420, Math.ceil(rawInset));
    }

    const scrollClearance = Math.min(600, railHeight + keyboardInset + 24);
    root.style.setProperty('--calloria-assessment-action-rail-height', `${railHeight}px`);
    root.style.setProperty('--calloria-assessment-keyboard-inset', `${keyboardInset}px`);
    root.style.setProperty('--calloria-assessment-scroll-clearance', `${scrollClearance}px`);
    if (keyboardInset > 0) root.setAttribute('data-calloria-assessment-keyboard-open', 'true');
    else root.removeAttribute('data-calloria-assessment-keyboard-open');
  }

  function scheduleMeasure() {
    if (frame) return;
    frame = window.requestAnimationFrame(measure);
  }

  const contentObserver = new MutationObserver(scheduleMeasure);
  contentObserver.observe(root, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['class', 'hidden', 'aria-hidden']
  });

  const bodyObserver = new MutationObserver(scheduleMeasure);
  bodyObserver.observe(body, { attributes: true, attributeFilter: ['class'] });

  window.addEventListener('resize', scheduleMeasure, { passive: true });
  window.addEventListener('orientationchange', scheduleMeasure, { passive: true });
  visualViewport?.addEventListener('resize', scheduleMeasure, { passive: true });
  visualViewport?.addEventListener('scroll', scheduleMeasure, { passive: true });
  mobileQuery?.addEventListener?.('change', scheduleMeasure);

  scheduleMeasure();
})();
