(() => {
  'use strict';
  const root = document.documentElement;
  const body = document.body;
  const topbar = document.querySelector('.ko-topbar');
  const nav = topbar?.querySelector('nav[aria-label="Staff navigation"]');
  const layout = document.querySelector('.ko-layout');
  const recordPanel = document.querySelector('.ko-record-panel');
  const editorPanel = document.querySelector('.ko-editor-panel');
  const recordList = document.getElementById('ko-record-list');
  const search = document.getElementById('ko-search');
  const editorTitle = document.getElementById('ko-editor-title');
  const workspace = document.getElementById('ko-workspace');
  if (!topbar || !nav || !layout || !recordPanel || !editorPanel || !recordList) return;

  const mobileQuery = window.matchMedia('(max-width: 760px)');
  const menuButton = document.createElement('button');
  menuButton.type = 'button';
  menuButton.className = 'ko-mobile-nav-toggle';
  menuButton.textContent = 'Menu';
  menuButton.setAttribute('aria-label', 'Open staff navigation');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-controls', 'ko-staff-navigation');
  nav.id = nav.id || 'ko-staff-navigation';
  topbar.insertBefore(menuButton, nav);

  const backButton = document.createElement('button');
  backButton.type = 'button';
  backButton.className = 'ko-mobile-back-records';
  backButton.textContent = '← Back to knowledge records';
  backButton.setAttribute('aria-label', 'Back to knowledge records');
  editorPanel.insertBefore(backButton, editorPanel.firstChild);

  const setMenu = open => {
    body.classList.toggle('ko-mobile-nav-open', Boolean(open));
    menuButton.setAttribute('aria-expanded', String(Boolean(open)));
    menuButton.textContent = open ? 'Close' : 'Menu';
    menuButton.setAttribute('aria-label', open ? 'Close staff navigation' : 'Open staff navigation');
  };
  const showRecords = ({ focus = false } = {}) => {
    if (!mobileQuery.matches) {
      body.classList.remove('ko-mobile-editor-active', 'ko-mobile-records-active');
      return;
    }
    body.classList.remove('ko-mobile-editor-active');
    body.classList.add('ko-mobile-records-active');
    if (focus) search?.focus({ preventScroll: true });
  };
  const showEditor = ({ focus = false } = {}) => {
    if (!mobileQuery.matches) return;
    body.classList.remove('ko-mobile-records-active');
    body.classList.add('ko-mobile-editor-active');
    if (focus) editorTitle?.focus?.({ preventScroll: true });
    editorPanel.scrollIntoView({ block: 'start', behavior: 'auto' });
  };
  const syncViewport = () => {
    if (!mobileQuery.matches) {
      body.classList.remove('ko-mobile-editor-active', 'ko-mobile-records-active', 'ko-mobile-nav-open');
      setMenu(false);
      return;
    }
    if (!body.classList.contains('ko-mobile-editor-active')) showRecords();
  };

  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('click', event => {
    if (!body.classList.contains('ko-mobile-nav-open')) return;
    if (!topbar.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (body.classList.contains('ko-mobile-nav-open')) {
        setMenu(false);
        menuButton.focus();
      } else if (body.classList.contains('ko-mobile-editor-active') && mobileQuery.matches) {
        showRecords({ focus: true });
      }
    }
  });

  backButton.addEventListener('click', () => showRecords({ focus: true }));
  recordList.addEventListener('click', event => {
    if (event.target.closest('.ko-record')) showEditor({ focus: false });
  });
  for (const id of ['ko-new-record', 'ko-revise-record']) {
    document.getElementById(id)?.addEventListener('click', () => showEditor({ focus: false }));
  }
  const workspaceObserver = new MutationObserver(() => {
    if (workspace && !workspace.hidden && mobileQuery.matches) showRecords();
  });
  if (workspace) workspaceObserver.observe(workspace, { attributes: true, attributeFilter: ['hidden'] });
  mobileQuery.addEventListener?.('change', syncViewport);
  window.addEventListener('resize', syncViewport, { passive: true });
  syncViewport();

  // Keep editor view state in the viewport after async workbench updates without
  // touching data, fetch, Supabase, authentication or publication handlers.
  if (editorTitle) {
    const titleObserver = new MutationObserver(() => {
      if (mobileQuery.matches && body.classList.contains('ko-mobile-editor-active')) {
        editorTitle.setAttribute('tabindex', '-1');
      }
    });
    titleObserver.observe(editorTitle, { childList: true, characterData: true, subtree: true });
    editorTitle.setAttribute('tabindex', '-1');
  }
  root.classList.add('calloria-ko-mobile-v8154-ready');
})();
