const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  'a[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(',');

function getAttribute(element, name) {
  return typeof element?.getAttribute === 'function' ? element.getAttribute(name) : null;
}

function isHiddenInDialogTree(dialog, element) {
  for (let node = element; node; node = node.parentElement) {
    if (node.hidden || node.inert || getAttribute(node, 'aria-hidden') === 'true') return true;
    if (node === dialog) return false;
  }
  return true;
}

function isRendered(element) {
  try {
    const view = element.ownerDocument?.defaultView;
    const style = view?.getComputedStyle?.(element);
    if (style && (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse')) {
      return false;
    }
  } catch {
    // A partial DOM/test environment may not implement computed styles.
  }
  return true;
}

export function shouldContainDialogFocus(dialog, target) {
  return Boolean(
    dialog
    && target
    && typeof dialog.contains === 'function'
    && !dialog.contains(target)
  );
}

export function isFocusableDialogElement(dialog, element) {
  if (!dialog || !element || typeof dialog.contains !== 'function' || !dialog.contains(element)) return false;
  if (element.disabled || element.hidden || getAttribute(element, 'tabindex') === '-1') return false;
  if (typeof element.matches !== 'function' || !element.matches(FOCUSABLE_SELECTOR)) return false;
  return !isHiddenInDialogTree(dialog, element) && isRendered(element);
}

export function getDialogFocusableElements(dialog) {
  if (!dialog || typeof dialog.querySelectorAll !== 'function') return [];
  return [...dialog.querySelectorAll(FOCUSABLE_SELECTOR)]
    .filter((element) => isFocusableDialogElement(dialog, element));
}

export function resolveDialogFocusTarget(dialog, preferred = null) {
  if (isFocusableDialogElement(dialog, preferred)) return preferred;
  return getDialogFocusableElements(dialog)[0] || dialog || null;
}
