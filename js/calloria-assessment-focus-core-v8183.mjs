const clean = (value) => String(value ?? '')
  .replace(/[\u200b-\u200d\ufeff]/g, '')
  .replace(/[\s\u00a0]+/g, ' ')
  .trim();

export function normaliseAssessmentFocusSignature(value) {
  return clean(value).slice(0, 240);
}

export function shouldTransferAssessmentFocus({
  keyboardInitiated = false,
  assessmentActive = false,
  before = '',
  after = ''
} = {}) {
  const previous = normaliseAssessmentFocusSignature(before);
  const current = normaliseAssessmentFocusSignature(after);
  return Boolean(keyboardInitiated && assessmentActive && previous && current && previous !== current);
}

