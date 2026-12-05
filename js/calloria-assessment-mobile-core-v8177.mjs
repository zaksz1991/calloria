const ACTION_PATTERNS = Object.freeze([
  Object.freeze({ kind: 'back', pattern: /\b(back|previous|prev)\b/i }),
  Object.freeze({ kind: 'advance', pattern: /\b(next|continue|submit|finish|complete|proceed|review|save and continue)\b/i })
]);

export function normaliseAssessmentActionLabel(value) {
  return String(value ?? '')
    .replace(/[\u2000-\u206f]/g, ' ')
    .replace(/[←→↵✓✔×✕]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function classifyAssessmentAction(value) {
  const label = normaliseAssessmentActionLabel(value);
  if (!label) return 'none';
  for (const item of ACTION_PATTERNS) {
    if (item.pattern.test(label)) return item.kind;
  }
  return 'none';
}

export function shouldActivateAssessmentUI({
  explicitMode = false,
  markerCount = 0,
  hasQuestionCue = false,
  choiceCount = 0,
  actionCount = 0
} = {}) {
  if (explicitMode) return true;
  const hasChoiceSet = Number(choiceCount) >= 2;
  const hasNavigation = Number(actionCount) >= 1;
  return (Number(markerCount) > 0 && (hasQuestionCue || hasChoiceSet))
    || (hasQuestionCue && hasChoiceSet && hasNavigation);
}

export function findSmallestChoiceGroupPath(ancestorChoiceCounts) {
  if (!Array.isArray(ancestorChoiceCounts)) return -1;
  return ancestorChoiceCounts.findIndex((count) => Number(count) >= 2 && Number(count) <= 12);
}

export function countAssessmentActions(labels) {
  if (!Array.isArray(labels)) return 0;
  return labels.filter((label) => classifyAssessmentAction(label) !== 'none').length;
}
