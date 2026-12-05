/* CALLORIA / FLOORSHIFT 3D v8.16.5 — mobile asset library/detail navigation. */
(() => {
  'use strict';

  const mobileQuery = window.matchMedia('(max-width: 720px)');
  const body = document.body;
  const sidebar = document.querySelector('.asset-sidebar');
  const detail = document.querySelector('.detail-column');
  const assetList = document.getElementById('assetList');
  if (!sidebar || !detail || !assetList) return;

  const backButton = document.createElement('button');
  backButton.type = 'button';
  backButton.className = 'mobile-library-back';
  backButton.textContent = '← Back to asset library';
  backButton.setAttribute('aria-label', 'Return to asset library');
  backButton.setAttribute('aria-controls', 'assetList');
  detail.insertBefore(backButton, detail.firstChild);

  let wasMobile = null;

  function setHiddenStates() {
    const mobile = mobileQuery.matches;
    const detailOpen = mobile && body.classList.contains('calloria-asset-inspector-detail');
    sidebar.setAttribute('aria-hidden', String(detailOpen));
    detail.setAttribute('aria-hidden', String(mobile && !detailOpen));
    if ('inert' in HTMLElement.prototype) {
      sidebar.inert = detailOpen;
      detail.inert = mobile && !detailOpen;
    }
  }

  function syncViewport() {
    const mobile = mobileQuery.matches;
    body.classList.toggle('calloria-asset-inspector-mobile', mobile);
    if (wasMobile !== null && wasMobile !== mobile) {
      body.classList.remove('calloria-asset-inspector-detail');
    }
    wasMobile = mobile;
    setHiddenStates();
  }

  function openDetail() {
    if (!mobileQuery.matches) return;
    body.classList.add('calloria-asset-inspector-detail');
    setHiddenStates();
    requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
      requestAnimationFrame(() => {
        backButton.focus({ preventScroll: true });
        backButton.scrollIntoView({ block: 'start', behavior: 'auto' });
      });
    });
  }

  function returnToLibrary() {
    if (!mobileQuery.matches || !body.classList.contains('calloria-asset-inspector-detail')) return;
    body.classList.remove('calloria-asset-inspector-detail');
    setHiddenStates();
    requestAnimationFrame(() => {
      const selected = assetList.querySelector('.asset-item.active')
        || assetList.querySelector('[data-asset-id]');
      if (selected) {
        selected.focus({ preventScroll: true });
        selected.scrollIntoView({ block: 'nearest', behavior: 'auto' });
      } else {
        document.getElementById('assetSearch')?.focus({ preventScroll: true });
      }
      window.dispatchEvent(new Event('resize'));
    });
  }

  document.addEventListener('click', (event) => {
    const assetButton = event.target.closest?.('#assetList [data-asset-id]');
    const assetId = assetButton?.dataset.assetId;
    if (!assetId || !mobileQuery.matches) return;
    // The original workbench listener updates state and replaces #assetList HTML
    // before awaiting the GLB fetch. Resolve the newly rendered active row by ID
    // instead of retaining the now-detached clicked button.
    window.setTimeout(() => {
      const selected = [...assetList.querySelectorAll('[data-asset-id]')]
        .find((button) => button.dataset.assetId === assetId);
      if (selected?.classList.contains('active')) openDetail();
    }, 0);
  }, true);

  backButton.addEventListener('click', returnToLibrary);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileQuery.matches && body.classList.contains('calloria-asset-inspector-detail')) {
      event.preventDefault();
      returnToLibrary();
    }
  });

  if (typeof mobileQuery.addEventListener === 'function') {
    mobileQuery.addEventListener('change', syncViewport);
  } else {
    mobileQuery.addListener(syncViewport);
  }
  syncViewport();
})();
