/* CALLORIA v8.18.3 — keyboard focus follows assessment question changes.
   This layer is observational: it does not change answers, scoring, progression,
   submission, persistence or application routing. */
import {
  normaliseAssessmentFocusSignature,
  shouldTransferAssessmentFocus
} from './calloria-assessment-focus-core-v8183.mjs';

(() => {
  const doc = document;
  const body = doc.body;
  const root = doc.getElementById('viewRoot');
  if (!body || !root) return;

  const ACTIVE_CLASS = 'calloria-mobile-assessment-ready';
  const QUESTION_SELECTOR = '.calloria-assessment-question';
  const ADVANCE_SELECTOR = '[data-calloria-assessment-action="advance"]';
  let pending = null;
  let pendingTimer = 0;
  let frame = 0;

  function active() {
    return body.classList.contains(ACTIVE_CLASS)
      && !body.classList.contains('calloria-game-launch')
      && !body.classList.contains('calloria-game-playing')
      && !body.classList.contains('calloria-immersive');
  }

  function visible(element) {
    if (!element || element.hidden || element.getAttribute('aria-hidden') === 'true') return false;
    const style = window.getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden' && element.getClientRects().length > 0;
  }

  function currentQuestion() {
    const questions = [...root.querySelectorAll(QUESTION_SELECTOR)].filter(visible);
    const current = questions.find((element) => element.matches(
      '[aria-current="step"], [data-current="true"], .active, .current, .is-active'
    ));
    if (current) return current;
    const focused = doc.activeElement?.closest?.(QUESTION_SELECTOR);
    if (focused && visible(focused)) return focused;
    return questions.length === 1 ? questions[0] : null;
  }

  function signature(question) {
    if (!question) return '';
    const heading = question.querySelector('legend, h1, h2, h3, h4, [role="heading"]');
    return normaliseAssessmentFocusSignature([
      question.getAttribute('data-question-id') || '',
      question.getAttribute('data-question-index') || '',
      heading?.textContent || question.getAttribute('aria-label') || question.textContent || ''
    ].filter(Boolean).join(' '));
  }

  function clearPending({ preserveMarker = false } = {}) {
    window.clearTimeout(pendingTimer);
    pendingTimer = 0;
    pending = null;
    if (!preserveMarker) delete root.dataset.calloriaKeyboardAdvance;
  }

  function focusQuestion(question) {
    if (!question || !active() || !question.isConnected) return;
    const target = question.querySelector('legend, h1, h2, h3, h4, [role="heading"]') || question;
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    try { target.focus({ preventScroll: true }); }
    catch { target.focus(); }
    if (doc.activeElement !== target) return;
    try { question.scrollIntoView({ block: 'nearest', behavior: 'auto' }); }
    catch { /* Older embedded browsers may not implement scrollIntoView options. */ }
  }

  function inspectQuestionChange() {
    frame = 0;
    if (!active()) {
      clearPending();
      return;
    }
    if (!pending) return;
    const question = currentQuestion();
    const after = signature(question);
    if (!shouldTransferAssessmentFocus({
      keyboardInitiated: true,
      assessmentActive: true,
      before: pending.before,
      after
    })) return;
    clearPending({ preserveMarker: true });
    // Keep the marker through the legacy 1.2s delayed announcer check.
    pendingTimer = window.setTimeout(() => {
      delete root.dataset.calloriaKeyboardAdvance;
      pendingTimer = 0;
    }, 1500);
    window.requestAnimationFrame(() => focusQuestion(question));
  }

  root.addEventListener('click', (event) => {
    if (!active() || event.detail !== 0) return;
    const target = event.target instanceof Element ? event.target : null;
    const action = target?.closest(ADVANCE_SELECTOR);
    if (!action) return;
    const question = currentQuestion();
    const before = signature(question);
    if (!before) return;
    clearPending();
    pending = { before };
    // The v8.18.2 announcement layer reads this before its MutationObserver
    // callback and suppresses only the duplicate question announcement.
    root.dataset.calloriaKeyboardAdvance = 'true';
    pendingTimer = window.setTimeout(clearPending, 1600);
  }, true);

  const observer = new MutationObserver(() => {
    if (frame) return;
    frame = window.requestAnimationFrame(inspectQuestionChange);
  });
  observer.observe(root, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['class', 'hidden', 'aria-hidden', 'aria-current', 'data-current', 'data-question-id', 'data-question-index']
  });

  const bodyObserver = new MutationObserver(() => {
    if (!active()) clearPending();
  });
  bodyObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
})();
