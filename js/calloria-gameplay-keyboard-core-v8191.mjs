const finitePositive = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
};

const NON_TEXT_INPUT_TYPES = new Set([
  'button', 'submit', 'reset', 'checkbox', 'radio', 'file', 'color',
  'date', 'datetime-local', 'month', 'time', 'week', 'range', 'hidden'
]);

/** True only for controls that can reasonably summon an on-screen keyboard. */
export function isGameplayEditableTarget(target) {
  if (!target || target.disabled || target.readOnly || target.getAttribute?.('aria-disabled') === 'true') return false;
  if (target.isContentEditable || target.getAttribute?.('contenteditable') === 'true') return true;

  const tag = String(target.tagName || '').toUpperCase();
  if (tag === 'TEXTAREA') return true;
  if (tag === 'INPUT') {
    const type = String(target.type || target.getAttribute?.('type') || 'text').toLowerCase();
    return !NON_TEXT_INPUT_TYPES.has(type);
  }

  return target.getAttribute?.('role') === 'textbox';
}

/**
 * Detect a software keyboard only while a text-editable workstation field has
 * focus. Supports both VisualViewport resizing and the VirtualKeyboard API.
 */
export function buildGameplayKeyboardState({
  touchDevice = false,
  referenceViewportHeight = 0,
  visualViewportHeight = 0,
  virtualKeyboardHeight = 0,
  activeEditable = false,
  previouslyOpen = false,
  minimumOcclusion = 110,
  minimumOcclusionRatio = 0.16
} = {}) {
  const reference = finitePositive(referenceViewportHeight, finitePositive(visualViewportHeight, 1));
  const visual = finitePositive(visualViewportHeight, reference);
  const virtualKeyboard = finitePositive(virtualKeyboardHeight, 0);
  const visualOcclusion = Math.max(0, reference - visual);
  const occlusion = Math.max(visualOcclusion, virtualKeyboard);
  const threshold = Math.max(
    finitePositive(minimumOcclusion, 110),
    Math.round(reference * finitePositive(minimumOcclusionRatio, 0.16))
  );
  // Keep the dock suppressed during the brief focusout-to-keyboard-dismissal
  // interval; the latch clears automatically once viewport occlusion recovers.
  const open = Boolean(touchDevice && (activeEditable || previouslyOpen) && occlusion >= threshold);
  const keyboardHeight = open ? Math.min(Math.ceil(occlusion), Math.max(0, reference - 80)) : 0;
  const availableHeight = open
    ? Math.max(1, Math.min(visual, reference - keyboardHeight))
    : visual;

  return {
    open,
    referenceHeight: Math.round(reference),
    visualHeight: Math.round(visual),
    occlusion: Math.round(occlusion),
    threshold,
    keyboardHeight,
    availableHeight: Math.round(availableHeight),
    css: {
      '--calloria-gameplay-keyboard-height': `${keyboardHeight}px`,
      '--calloria-gameplay-visible-height': `${Math.round(availableHeight)}px`
    }
  };
}
