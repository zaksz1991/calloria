/* v8.15.8 — accessible staff navigation and mobile coaching action sheet.
   No call, scoring, authentication or storage operations are introduced here. */
(() => {
  const init = () => {
    const header = document.querySelector('.topbar');
    const nav = header?.querySelector('.topnav');
    const coach = document.querySelector('.coach-panel');
    const callPanel = document.querySelector('.call-panel');
    const actionGrid = document.querySelector('#action-grid');
    if (!header || !nav || !coach || !callPanel || !actionGrid) return;

    // Staff navigation: compact on phones, original inline nav on desktop.
    nav.id ||= 'voice-staff-navigation';
    nav.setAttribute('aria-label', 'Staff navigation');
    const menuToggle = document.createElement('button');
    menuToggle.type = 'button';
    menuToggle.className = 'voice-mobile-menu-toggle';
    menuToggle.setAttribute('aria-controls', nav.id);
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open staff navigation');
    menuToggle.textContent = 'Menu';
    header.insertBefore(menuToggle, nav);

    const closeMenu = ({ restoreFocus = false } = {}) => {
      nav.classList.remove('is-mobile-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open staff navigation');
      menuToggle.textContent = 'Menu';
      if (restoreFocus) menuToggle.focus();
    };
    const openMenu = () => {
      nav.classList.add('is-mobile-open');
      menuToggle.setAttribute('aria-expanded', 'true');
      menuToggle.setAttribute('aria-label', 'Close staff navigation');
      menuToggle.textContent = 'Close';
      const firstLink = nav.querySelector('a,button:not([hidden])');
      firstLink?.focus({ preventScroll: true });
    };
    menuToggle.addEventListener('click', () => menuToggle.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu());
    nav.addEventListener('click', event => { if (event.target.closest('a,button')) closeMenu(); });

    // The coach sheet exposes the existing action grid and optional wording field.
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'voice-mobile-coach-toggle';
    trigger.textContent = 'Open coaching actions';
    trigger.setAttribute('aria-controls', 'voice-coach-panel');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-label', 'Open coaching actions and response wording');
    const conversation = callPanel.querySelector('#conversation');
    if (conversation) callPanel.insertBefore(trigger, conversation);
    else callPanel.append(trigger);
    coach.id = 'voice-coach-panel';
    const coachTitle = coach.querySelector('h2');
    if (coachTitle) { coachTitle.id ||= 'voice-coach-title'; coach.setAttribute('aria-labelledby', coachTitle.id); }
    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'voice-mobile-coach-close';
    closeButton.textContent = 'Close coaching actions';
    coach.insertBefore(closeButton, coach.firstChild);
    const scrim = document.createElement('button');
    scrim.type = 'button';
    scrim.className = 'voice-mobile-scrim';
    scrim.setAttribute('aria-label', 'Close coaching actions');
    scrim.hidden = true;
    document.body.append(scrim);

    const focusable = () => [...coach.querySelectorAll('button:not([disabled]):not([hidden]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),a[href]')]
      .filter(element => element.getClientRects().length > 0);
    const updateTrigger = () => {
      const available = actionGrid.querySelector('.action-button:not([disabled]):not([hidden])');
      trigger.classList.toggle('is-visible', Boolean(available));
      trigger.disabled = !available;
      if (!available && coach.classList.contains('is-mobile-open')) closeCoach();
    };
    const closeCoach = ({ restoreFocus = false } = {}) => {
      coach.classList.remove('is-mobile-open');
      scrim.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      document.documentElement.classList.remove('voice-coach-open');
      if (restoreFocus && !trigger.disabled) trigger.focus({ preventScroll: true });
    };
    const openCoach = () => {
      if (trigger.disabled) return;
      closeMenu();
      coach.classList.add('is-mobile-open');
      scrim.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      document.documentElement.classList.add('voice-coach-open');
      closeButton.focus({ preventScroll: true });
      coach.scrollTop = 0;
    };
    trigger.addEventListener('click', openCoach);
    closeButton.addEventListener('click', () => closeCoach({ restoreFocus: true }));
    scrim.addEventListener('click', () => closeCoach({ restoreFocus: true }));
    actionGrid.addEventListener('click', event => {
      const action = event.target.closest('.action-button');
      if (action && !action.disabled && !action.hidden) closeCoach({ restoreFocus: true });
    });
    document.addEventListener('pointerdown', event => {
      if (!header.contains(event.target) && menuToggle.getAttribute('aria-expanded') === 'true') closeMenu();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        if (coach.classList.contains('is-mobile-open')) { event.preventDefault(); closeCoach({ restoreFocus: true }); return; }
        if (menuToggle.getAttribute('aria-expanded') === 'true') { event.preventDefault(); closeMenu({ restoreFocus: true }); return; }
      }
      if (event.key === 'Tab' && coach.classList.contains('is-mobile-open')) {
        const items = focusable();
        if (!items.length) { event.preventDefault(); closeButton.focus(); return; }
        const first = items[0], last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });
    const desktop = window.matchMedia('(min-width: 761px)');
    desktop.addEventListener?.('change', event => { if (event.matches) { closeMenu(); closeCoach(); } });
    const observer = new MutationObserver(updateTrigger);
    observer.observe(actionGrid, { subtree:true, childList:true, attributes:true, attributeFilter:['disabled','hidden'] });
    updateTrigger();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once:true });
  else init();
})();
