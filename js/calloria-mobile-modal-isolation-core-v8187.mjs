/**
 * Temporarily removes background regions from pointer, keyboard and assistive-
 * technology interaction while CALLORIA's mobile destination dialog is open.
 * Original inert / aria-hidden values are restored exactly and only once.
 */
export function isolateModalBackground(targets = []) {
  const uniqueTargets = [...new Set((Array.isArray(targets) ? targets : []).filter(Boolean))];
  const snapshots = uniqueTargets.map((target) => ({
    target,
    inert: Boolean(target.inert),
    hadAriaHidden: typeof target.hasAttribute === 'function' && target.hasAttribute('aria-hidden'),
    ariaHidden: typeof target.getAttribute === 'function' ? target.getAttribute('aria-hidden') : null
  }));

  for (const { target } of snapshots) {
    target.inert = true;
    if (typeof target.setAttribute === 'function') target.setAttribute('aria-hidden', 'true');
  }

  let restored = false;
  return function restoreModalBackground() {
    if (restored) return false;
    restored = true;
    for (const snapshot of snapshots) {
      const { target, inert, hadAriaHidden, ariaHidden } = snapshot;
      target.inert = inert;
      if (typeof target.setAttribute !== 'function' || typeof target.removeAttribute !== 'function') continue;
      if (hadAriaHidden) target.setAttribute('aria-hidden', ariaHidden ?? '');
      else target.removeAttribute('aria-hidden');
    }
    return true;
  };
}
