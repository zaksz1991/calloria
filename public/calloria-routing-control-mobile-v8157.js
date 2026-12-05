/* v8.15.7 — accessible compact navigation for Routing Control. */
(() => {
  const header = document.querySelector('.topbar');
  const nav = header?.querySelector('nav');
  if (!header || !nav || header.querySelector('.routing-mobile-menu-toggle')) return;

  nav.id ||= 'routing-staff-navigation';
  nav.setAttribute('aria-label', 'Staff navigation');

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'routing-mobile-menu-toggle';
  toggle.setAttribute('aria-controls', nav.id);
  toggle.setAttribute('aria-expanded', 'false');
  toggle.textContent = 'Menu';
  toggle.setAttribute('aria-label', 'Open staff navigation');
  header.insertBefore(toggle, nav);

  const close = ({ restoreFocus = false } = {}) => {
    nav.classList.remove('is-mobile-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Menu';
    toggle.setAttribute('aria-label', 'Open staff navigation');
    if (restoreFocus) toggle.focus();
  };
  const open = () => {
    nav.classList.add('is-mobile-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.textContent = 'Close';
    toggle.setAttribute('aria-label', 'Close staff navigation');
  };

  toggle.addEventListener('click', () => {
    if (toggle.getAttribute('aria-expanded') === 'true') close();
    else open();
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a,button')) close();
  });
  document.addEventListener('pointerdown', event => {
    if (!header.contains(event.target) && toggle.getAttribute('aria-expanded') === 'true') close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      event.preventDefault();
      close({ restoreFocus: true });
    }
  });
  const desktop = window.matchMedia('(min-width: 761px)');
  const onDesktop = event => { if (event.matches) close(); };
  desktop.addEventListener?.('change', onDesktop);
})();
