/* FLOORSHIFT 3D v8.16.4 — progressive mobile controls for public Customer Care. */
(() => {
  'use strict';
  const init = () => {
    const header = document.querySelector('.care-header');
    const brand = document.querySelector('.care-brand');
    const headerMeta = document.querySelector('.header-meta');
    const layout = document.querySelector('.care-layout');
    const portfolio = document.querySelector('.portfolio-panel');
    const assistant = document.querySelector('.assistant-panel');
    const heading = document.querySelector('.assistant-heading');
    const conversation = document.querySelector('#conversation');
    const caseOpen = document.querySelector('#case-open-button');
    const caseTrack = document.querySelector('#case-track-toggle');
    const caseLookup = document.querySelector('#case-lookup-panel');
    const question = document.querySelector('#question');
    const sendButton = document.querySelector('#send-button');
    const caseDialog = document.querySelector('#case-dialog');
    if (!header || !brand || !headerMeta || !layout || !portfolio || !assistant || !heading || !conversation || !caseOpen || !caseTrack || !caseLookup || !question || !sendButton || !caseDialog) return;
    if (document.documentElement.dataset.calloriaCareMobileV8164 === 'ready') return;
    document.documentElement.dataset.calloriaCareMobileV8164 = 'ready';

    const mobileQuery = window.matchMedia('(max-width: 740px)');
    const menuButton = document.createElement('button');
    menuButton.type = 'button';
    menuButton.className = 'care-mobile-menu-button';
    menuButton.id = 'care-mobile-menu-toggle';
    menuButton.textContent = 'Menu';
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-controls', 'care-header-links');
    headerMeta.id = 'care-header-links';
    header.insertBefore(menuButton, headerMeta);

    const tools = document.createElement('div');
    tools.className = 'care-mobile-tools';
    tools.setAttribute('aria-label', 'Customer Care shortcuts');
    const productsButton = document.createElement('button');
    productsButton.type = 'button';
    productsButton.id = 'care-mobile-products-toggle';
    productsButton.textContent = 'Products & privacy';
    productsButton.setAttribute('aria-expanded', 'false');
    productsButton.setAttribute('aria-controls', 'care-mobile-products-panel');
    const openCaseButton = document.createElement('button');
    openCaseButton.type = 'button';
    openCaseButton.id = 'care-mobile-open-case';
    openCaseButton.textContent = 'Open support case';
    const trackCaseButton = document.createElement('button');
    trackCaseButton.type = 'button';
    trackCaseButton.id = 'care-mobile-track-case';
    trackCaseButton.textContent = 'Track existing case';
    tools.append(productsButton, openCaseButton, trackCaseButton);
    heading.insertAdjacentElement('afterend', tools);

    portfolio.id = portfolio.id || 'care-mobile-products-panel';
    const returnButton = document.createElement('button');
    returnButton.type = 'button';
    returnButton.className = 'care-mobile-return-button';
    returnButton.id = 'care-mobile-return-assistant';
    returnButton.textContent = 'Return to Customer Care assistant';
    const privacyNote = portfolio.querySelector('.privacy-note');
    if (privacyNote) privacyNote.insertAdjacentElement('afterend', returnButton);
    else portfolio.append(returnButton);

    const closeMenu = (restoreFocus = false) => {
      header.classList.remove('care-header-nav-open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.textContent = 'Menu';
      if (restoreFocus) menuButton.focus();
    };
    menuButton.addEventListener('click', () => {
      const opening = !header.classList.contains('care-header-nav-open');
      header.classList.toggle('care-header-nav-open', opening);
      menuButton.setAttribute('aria-expanded', String(opening));
      menuButton.textContent = opening ? 'Close' : 'Menu';
      if (opening) {
        const firstLink = headerMeta.querySelector('a');
        firstLink?.focus({ preventScroll: true });
      }
    });
    headerMeta.addEventListener('click', event => {
      if (event.target.closest('a')) closeMenu(false);
    });

    const showProducts = (show) => {
      document.body.classList.toggle('care-mobile-products-open', show);
      productsButton.setAttribute('aria-expanded', String(show));
      productsButton.textContent = show ? 'Back to assistant' : 'Products & privacy';
      if (show) {
        const firstPlatform = portfolio.querySelector('.platform-card');
        portfolio.scrollIntoView({ block: 'start', behavior: 'smooth' });
        window.setTimeout(() => (firstPlatform || returnButton).focus({ preventScroll: true }), 80);
      } else {
        assistant.scrollIntoView({ block: 'start', behavior: 'smooth' });
        window.setTimeout(() => question.focus({ preventScroll: true }), 80);
      }
    };
    productsButton.addEventListener('click', () => {
      showProducts(!document.body.classList.contains('care-mobile-products-open'));
    });
    returnButton.addEventListener('click', () => showProducts(false));

    const syncDisabled = () => {
      openCaseButton.disabled = caseOpen.disabled;
      trackCaseButton.disabled = caseTrack.disabled;
      openCaseButton.textContent = /human follow-up/i.test(caseOpen.textContent)
        ? 'Create human follow-up case'
        : 'Open support case';
    };
    openCaseButton.addEventListener('click', () => {
      caseOpen.click();
      closeMenu(false);
    });
    trackCaseButton.addEventListener('click', () => {
      if (caseTrack.disabled) return;
      if (caseLookup.hidden) caseTrack.click();
      closeMenu(false);
      window.setTimeout(() => {
        caseLookup.scrollIntoView({ block: 'center', behavior: 'smooth' });
        document.querySelector('#case-reference')?.focus({ preventScroll: true });
      }, 80);
    });
    const observer = new MutationObserver(syncDisabled);
    observer.observe(caseOpen, { attributes: true, attributeFilter: ['disabled', 'aria-disabled'], childList: true, characterData: true, subtree: true });
    observer.observe(caseTrack, { attributes: true, attributeFilter: ['disabled', 'aria-disabled'] });
    syncDisabled();

    const onEscape = event => {
      if (event.key !== 'Escape') return;
      if (header.classList.contains('care-header-nav-open')) {
        event.preventDefault();
        closeMenu(true);
      } else if (document.body.classList.contains('care-mobile-products-open')) {
        event.preventDefault();
        showProducts(false);
        productsButton.focus({ preventScroll: true });
      }
    };
    document.addEventListener('keydown', onEscape);
    document.addEventListener('pointerdown', event => {
      if (!header.contains(event.target) && header.classList.contains('care-header-nav-open')) closeMenu(false);
    });
    const applyViewport = () => {
      if (mobileQuery.matches) {
        document.body.classList.add('care-mobile-chat-first');
      } else {
        closeMenu(false);
        document.body.classList.remove('care-mobile-chat-first', 'care-mobile-products-open');
        productsButton.setAttribute('aria-expanded', 'false');
        productsButton.textContent = 'Products & privacy';
      }
    };
    mobileQuery.addEventListener?.('change', applyViewport);
    applyViewport();

    // Keep the shortcut state aligned with the original workbench's send/disable state.
    const sendObserver = new MutationObserver(() => {
      tools.dataset.busy = String(sendButton.disabled);
    });
    sendObserver.observe(sendButton, { attributes: true, attributeFilter: ['disabled'] });
    tools.dataset.busy = String(sendButton.disabled);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
