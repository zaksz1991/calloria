const clean = (value) => String(value ?? '')
  .replace(/[\u200b-\u200d\ufeff]/g, '')
  .replace(/[\s\u00a0]+/g, ' ')
  .trim();

const bounded = (value, limit = 220) => {
  const text = clean(value);
  return text.length > limit ? `${text.slice(0, limit - 1).trimEnd()}…` : text;
};

export function normaliseAssessmentInteractionText(value) {
  return clean(value);
}

export function buildAssessmentSelectionAnnouncement({ label = '', checked = true } = {}) {
  const name = bounded(label, 160);
  if (!name) return '';
  return `${checked ? 'Selected' : 'Cleared'}: ${name}`;
}

export function buildAssessmentQuestionAnnouncement({ progress = '', heading = '' } = {}) {
  const step = bounded(progress, 70);
  const title = bounded(heading, 180);
  if (step && title) return `${step}. ${title}`;
  return step || title;
}

export function buildAssessmentValidationAnnouncement({ messages = [], invalidCount = 0 } = {}) {
  const message = Array.isArray(messages)
    ? messages.map(clean).find(Boolean)
    : clean(messages);
  if (message) return bounded(message);
  if (Number(invalidCount) > 0) {
    return 'Some responses need attention. Review the highlighted fields.';
  }
  return 'The assessment did not advance. Review the current question and any validation message.';
}

export function didAssessmentQuestionChange(before, after) {
  const previous = clean(before);
  const current = clean(after);
  return Boolean(previous && current && previous !== current);
}
