/* CALLORIA v8.18.2 — non-invasive assessment interaction feedback.
   Announces selected answers, identifiable question changes and visible validation
   feedback through the existing accessibility status region. It does not own scoring,
   answer state, progression, persistence or submission. */
import {
  buildAssessmentSelectionAnnouncement,
  buildAssessmentQuestionAnnouncement,
  buildAssessmentValidationAnnouncement,
  didAssessmentQuestionChange,
  normaliseAssessmentInteractionText
} from './calloria-assessment-interaction-core-v8182.mjs';

const doc = document;
const body = doc.body;
const root = doc.getElementById('viewRoot');

if (body && root) {
  const ACTIVE_CLASS = 'calloria-mobile-assessment-ready';
  const QUESTION_SELECTOR = '.calloria-assessment-question';
  const ADVANCE_SELECTOR = '[data-calloria-assessment-action="advance"]';
  const ERROR_SELECTOR = '[role="alert"], [aria-live="assertive"], .calloria-validation-message, [class*="validation-error"], [class*="error-message"]';
  const live = doc.getElementById('calloriaA11yLive') || createLiveRegion();
  let lastAnnouncement = '';
  let lastQuestionSignature = '';
  let announceTimer = 0;
  let advanceTimer = 0;

  function createLiveRegion() {
    const node = doc.createElement('div');
    node.id = 'calloriaA11yLive';
    node.className = 'calloria-a11y-live-region';
    node.setAttribute('role', 'status');
    node.setAttribute('aria-live', 'polite');
    node.setAttribute('aria-atomic', 'true');
    body.append(node);
    return node;
  }

  function active() {
    return body.classList.contains(ACTIVE_CLASS)
      && !body.classList.contains('calloria-game-launch')
      && !body.classList.contains('calloria-game-playing')
      && !body.classList.contains('calloria-immersive');
  }

  function visible(element) {
    if (!(element instanceof Element) || element.hidden || element.getAttribute('aria-hidden') === 'true') return false;
    const style = window.getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden' && element.getClientRects().length > 0;
  }

  function announce(message) {
    const text = normaliseAssessmentInteractionText(message);
    if (!text || !live || text === lastAnnouncement || doc.hidden) return;
    lastAnnouncement = text;
    live.textContent = '';
    window.clearTimeout(announceTimer);
    announceTimer = window.setTimeout(() => {
      if (live.isConnected) live.textContent = text;
    }, 35);
  }

  function findLabel(input) {
    const wrapping = input.closest('label');
    if (wrapping) return wrapping;
    if (!input.id) return null;
    const escaped = window.CSS?.escape
      ? window.CSS.escape(input.id)
      : input.id.replace(/["\\]/g, '\\$&');
    return root.querySelector(`label[for="${escaped}"]`);
  }

  function getVisibleQuestion() {
    const questions = [...root.querySelectorAll(QUESTION_SELECTOR)].filter(visible);
    const focused = doc.activeElement?.closest?.(QUESTION_SELECTOR);
    if (focused && visible(focused)) return focused;
    const flagged = questions.find((element) => element.matches(
      '[aria-current="step"], [data-current="true"], .active, .current, .is-active'
    ));
    if (flagged) return flagged;
    return questions.length === 1 ? questions[0] : null;
  }

  function questionSnapshot() {
    const question = getVisibleQuestion();
    if (!question) return '';
    const heading = question.querySelector('legend, h1, h2, h3, h4, [role="heading"]');
    const headingText = normaliseAssessmentInteractionText(
      heading?.textContent || question.getAttribute('aria-label') || question.getAttribute('data-question-label') || ''
    );
    const allText = root.textContent || '';
    const progress = allText.match(/\bQuestion\s+\d+\s+of\s+\d+\b/i)?.[0] || '';
    const announcement = buildAssessmentQuestionAnnouncement({ progress, heading: headingText });
    return announcement;
  }

  function syncQuestionAnnouncement() {
    if (!active()) {
      lastQuestionSignature = '';
      return;
    }
    const next = questionSnapshot();
    if (!lastQuestionSignature) {
      lastQuestionSignature = next;
      return;
    }
    if (didAssessmentQuestionChange(lastQuestionSignature, next)) {
      // v8.18.3 moves keyboard focus to the new question heading. That focus
      // event already announces the heading, so avoid a duplicate live message.
      if (root.dataset.calloriaKeyboardAdvance !== 'true') announce(next);
    }
    if (next) lastQuestionSignature = next;
  }

  function validationFeedback() {
    const messages = [...root.querySelectorAll(ERROR_SELECTOR)]
      .filter(visible)
      .map((element) => normaliseAssessmentInteractionText(element.textContent))
      .filter(Boolean);
    const invalidCount = [...root.querySelectorAll('[aria-invalid="true"]')].filter(visible).length;
    return buildAssessmentValidationAnnouncement({ messages, invalidCount });
  }

  root.addEventListener('change', (event) => {
    if (!active()) return;
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !['radio', 'checkbox'].includes(input.type) || input.disabled) return;
    const label = findLabel(input);
    const name = normaliseAssessmentInteractionText(
      label?.textContent || input.getAttribute('aria-label') || input.value || ''
    );
    announce(buildAssessmentSelectionAnnouncement({ label: name, checked: input.checked }));
  }, true);

  root.addEventListener('click', (event) => {
    if (!active()) return;
    const target = event.target instanceof Element ? event.target : null;
    const customRadio = target?.closest('[role="radio"]');
    if (customRadio && customRadio.getAttribute('aria-disabled') !== 'true') {
      window.queueMicrotask(() => {
        const name = normaliseAssessmentInteractionText(
          customRadio.getAttribute('aria-label') || customRadio.textContent
        );
        const checked = customRadio.getAttribute('aria-checked') !== 'false';
        announce(buildAssessmentSelectionAnnouncement({ label: name, checked }));
      });
    }

    const action = target?.closest(ADVANCE_SELECTOR);
    if (!action) return;
    window.clearTimeout(advanceTimer);
    const before = questionSnapshot();
    advanceTimer = window.setTimeout(() => {
      if (!active()) return;
      const after = questionSnapshot();
      if (didAssessmentQuestionChange(before, after)) {
        lastQuestionSignature = after;
        if (root.dataset.calloriaKeyboardAdvance !== 'true') announce(after);
        return;
      }
      if (before && after && before === after) announce(validationFeedback());
    }, 1200);
  }, true);

  const observer = new MutationObserver(() => {
    window.requestAnimationFrame(syncQuestionAnnouncement);
  });
  observer.observe(root, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['class', 'hidden', 'aria-hidden', 'aria-current', 'data-current']
  });

  const bodyObserver = new MutationObserver(() => {
    if (active()) syncQuestionAnnouncement();
    else {
      lastQuestionSignature = '';
      window.clearTimeout(advanceTimer);
    }
  });
  bodyObserver.observe(body, { attributes: true, attributeFilter: ['class'] });

  syncQuestionAnnouncement();
}
