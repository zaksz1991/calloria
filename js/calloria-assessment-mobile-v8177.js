import {
  classifyAssessmentAction,
  findSmallestChoiceGroupPath,
  shouldActivateAssessmentUI
} from './calloria-assessment-mobile-core-v8177.mjs';

const root = document.getElementById('viewRoot');
const body = document.body;

if (!root || !body) {
  console.warn('[CALLORIA mobile assessment] Main view container was not found; enhancement was not mounted.');
} else {
  const ACTION_SELECTOR = 'button, input[type="submit"], input[type="button"], [role="button"], a[href]';
  const CHOICE_SELECTOR = 'input[type="radio"], input[type="checkbox"]';
  const MARKER_SELECTOR = [
    '[data-assessment]', '[data-aptitude]', '[data-question]',
    '[class*="assessment"]', '[id*="assessment"]',
    '[class*="aptitude"]', '[id*="aptitude"]',
    '[class*="question-card"]', '[data-calloria-assessment]'
  ].join(',');
  const QUESTION_SELECTOR = [
    '[data-question]', '[class*="question-card"]',
    '[class*="assessment-question"]', '[class*="aptitude-question"]'
  ].join(',');
  const OPTION_SELECTOR = [
    '[data-answer]', '[class*="answer-option"]', '[class*="assessment-option"]',
    '[class*="choice-option"]', '[class~="option"]', '[class~="answer"]'
  ].join(',');
  const GROUP_SELECTOR = [
    'fieldset', '[role="radiogroup"]', '[role="group"]', '[data-options]',
    '[class*="question-options"]', '[class*="assessment-options"]',
    '[class*="answer-list"]', '[class*="choice-list"]', '[class*="option-list"]',
    '[class*="answer-options"]', '[class*="choice-options"]',
    '[class~="options"]', '[class~="answers"]', '[class~="choices"]'
  ].join(',');

  const normalText = (element) => [
    element?.getAttribute?.('aria-label'),
    element?.getAttribute?.('title'),
    element?.value,
    element?.textContent
  ].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();

  function isVisible(element) {
    if (!(element instanceof HTMLElement)) return false;
    if (element.hidden || element.getAttribute('aria-hidden') === 'true') return false;
    const style = window.getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden';
  }

  function detectAssessment() {
    const text = (root.textContent || '').toLowerCase();
    const controls = [...root.querySelectorAll(CHOICE_SELECTOR)];
    const actions = [...root.querySelectorAll(ACTION_SELECTOR)]
      .filter((element) => isVisible(element) && classifyAssessmentAction(normalText(element)) !== 'none');
    const markers = root.querySelectorAll(MARKER_SELECTOR).length;
    const hasQuestionCue = /\b(aptitude|assessment|question\s*\d+|questionnaire|candidate test)\b/i.test(text);
    return shouldActivateAssessmentUI({
      explicitMode: body.classList.contains('calloria-assessment-mode'),
      markerCount: markers,
      hasQuestionCue,
      choiceCount: controls.length,
      actionCount: actions.length
    });
  }

  function markChoiceInputs() {
    const inputs = [...root.querySelectorAll(CHOICE_SELECTOR)];
    const markedGroups = new Set();

    for (const input of inputs) {
      const label = input.closest('label') || (input.id
        ? root.querySelector(`label[for="${window.CSS?.escape ? window.CSS.escape(input.id) : input.id.replace(/["\\]/g, '\\$&')}"]`)
        : null);
      label?.classList.add('calloria-assessment-option');
      input.classList.add('calloria-assessment-choice-input');

      let explicitGroup = input.closest(GROUP_SELECTOR);
      if (explicitGroup && root.contains(explicitGroup)) {
        explicitGroup.classList.add('calloria-assessment-options');
        markedGroups.add(explicitGroup);
        continue;
      }

      const ancestors = [];
      let current = input.parentElement;
      while (current && current !== root) {
        ancestors.push(current);
        current = current.parentElement;
      }
      const index = findSmallestChoiceGroupPath(ancestors.map((node) => node.querySelectorAll(CHOICE_SELECTOR).length));
      if (index >= 0) {
        const group = ancestors[index];
        group.classList.add('calloria-assessment-options');
        markedGroups.add(group);
      }
    }

    for (const group of markedGroups) {
      let question = group;
      for (let depth = 0; depth < 4 && question.parentElement && question.parentElement !== root; depth += 1) {
        const parent = question.parentElement;
        if (parent.matches('article, section, [data-question], [class*="question-card"], [class*="assessment-question"]')
          || parent.querySelector('h2, h3, h4, legend')) {
          question = parent;
          break;
        }
        question = parent;
      }
      question.classList.add('calloria-assessment-question');
    }
  }

  function markSemanticAssessmentElements() {
    root.querySelectorAll(QUESTION_SELECTOR).forEach((element) => {
      element.classList.add('calloria-assessment-question');
    });
    root.querySelectorAll(OPTION_SELECTOR).forEach((element) => {
      element.classList.add('calloria-assessment-option');
    });
    root.querySelectorAll(GROUP_SELECTOR).forEach((element) => {
      if (element.querySelector(CHOICE_SELECTOR) || /option|answer|choice/i.test(element.className || '')) {
        element.classList.add('calloria-assessment-options');
      }
    });
  }

  function markActions() {
    const actions = [...root.querySelectorAll(ACTION_SELECTOR)]
      .filter((element) => isVisible(element))
      .map((element) => ({ element, kind: classifyAssessmentAction(normalText(element)) }))
      .filter((item) => item.kind !== 'none');

    for (const { element, kind } of actions) {
      element.classList.add('calloria-assessment-action');
      element.dataset.calloriaAssessmentAction = kind;
      let container = element.parentElement;
      if (container && container !== root) {
        container.classList.add('calloria-assessment-actions');
      }
    }
  }

  function markTables() {
    root.querySelectorAll('table').forEach((table) => {
      const host = table.parentElement;
      if (host && host !== root) host.classList.add('calloria-assessment-table-scroll');
    });
  }

  let scheduled = false;
  function scan() {
    scheduled = false;
    const active = detectAssessment();
    body.classList.toggle('calloria-mobile-assessment-ready', active);
    root.classList.toggle('calloria-mobile-assessment-surface', active);
    if (!active) return;
    markChoiceInputs();
    markSemanticAssessmentElements();
    markActions();
    markTables();
  }

  function scheduleScan() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(scan);
  }

  const contentObserver = new MutationObserver(scheduleScan);
  contentObserver.observe(root, { subtree: true, childList: true, characterData: true });

  let previousExplicitMode = body.classList.contains('calloria-assessment-mode');
  const modeObserver = new MutationObserver(() => {
    const explicitMode = body.classList.contains('calloria-assessment-mode');
    if (explicitMode !== previousExplicitMode) {
      previousExplicitMode = explicitMode;
      scheduleScan();
    }
  });
  modeObserver.observe(body, { attributes: true, attributeFilter: ['class'] });

  scheduleScan();
}
