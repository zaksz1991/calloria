/* v8.15.6: accessible compact navigation for the Performance & Career page only. */
(() => {
  const nav = document.querySelector('.perf-nav');
  const topbar = document.querySelector('.perf-topbar');
  if (!nav || !topbar || document.querySelector('.perf-mobile-menu-toggle')) return;

  nav.id ||= 'perf-nav';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'perf-mobile-menu-toggle';
  toggle.setAttribute('aria-controls', nav.id);
  toggle.setAttribute('aria-expanded', 'false');
  toggle.textContent = 'Menu';
  const brand = topbar.querySelector('.perf-brand');
  if (brand) brand.insertAdjacentElement('afterend', toggle);
  else topbar.insertBefore(toggle, nav);

  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
  const close = ({ restoreFocus = false } = {}) => {
    nav.classList.remove('is-mobile-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Menu';
    if (restoreFocus) toggle.focus();
  };
  const open = () => {
    nav.classList.add('is-mobile-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.textContent = 'Close';
  };

  toggle.addEventListener('click', () => isOpen() ? close() : open());
  nav.addEventListener('click', event => {
    const destination = event.target.closest('a, button');
    if (destination) close({ restoreFocus: false });
  });
  document.addEventListener('click', event => {
    if (isOpen() && !nav.contains(event.target) && !toggle.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      event.preventDefault();
      close({ restoreFocus: true });
    }
  });
  const desktop = window.matchMedia('(min-width: 761px)');
  const handleBreakpoint = event => { if (event.matches) close(); };
  if (desktop.addEventListener) desktop.addEventListener('change', handleBreakpoint);
  else desktop.addListener(handleBreakpoint);
})();
