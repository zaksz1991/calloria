import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  normaliseAssessmentInteractionText,
  buildAssessmentSelectionAnnouncement,
  buildAssessmentQuestionAnnouncement,
  buildAssessmentValidationAnnouncement,
  didAssessmentQuestionChange
} from '../js/calloria-assessment-interaction-core-v8182.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFile(path.join(root, name), 'utf8');

 test('normalises whitespace and zero-width characters in accessible text', () => {
  assert.equal(normaliseAssessmentInteractionText('  Select\u200b   the next   option  '), 'Select the next option');
});

test('announces checked and cleared response labels without exposing raw input values', () => {
  assert.equal(buildAssessmentSelectionAnnouncement({ label: 'Customer service', checked: true }), 'Selected: Customer service');
  assert.equal(buildAssessmentSelectionAnnouncement({ label: 'Customer service', checked: false }), 'Cleared: Customer service');
  assert.equal(buildAssessmentSelectionAnnouncement({ label: '' }), '');
});

test('builds a concise question progress announcement', () => {
  assert.equal(
    buildAssessmentQuestionAnnouncement({ progress: 'Question 2 of 8', heading: 'Handling an upset customer' }),
    'Question 2 of 8. Handling an upset customer'
  );
  assert.equal(buildAssessmentQuestionAnnouncement({ heading: 'Communication skills' }), 'Communication skills');
});

test('validation feedback prefers the visible message and has a safe fallback', () => {
  assert.equal(buildAssessmentValidationAnnouncement({ messages: [' Please choose one answer. '], invalidCount: 1 }), 'Please choose one answer.');
  assert.equal(buildAssessmentValidationAnnouncement({ messages: [], invalidCount: 2 }), 'Some responses need attention. Review the highlighted fields.');
  assert.match(buildAssessmentValidationAnnouncement(), /did not advance/i);
});

test('question change requires two identifiable non-empty signatures', () => {
  assert.equal(didAssessmentQuestionChange('Question 1. A', 'Question 2. B'), true);
  assert.equal(didAssessmentQuestionChange('', 'Question 2. B'), false);
  assert.equal(didAssessmentQuestionChange('Question 1. A', 'Question 1. A'), false);
});

test('runtime is gated to the existing assessment-ready state and reuses one live region', async () => {
  const runtime = await read('js/calloria-assessment-interaction-v8182.js');
  assert.match(runtime, /calloria-mobile-assessment-ready/);
  assert.match(runtime, /getElementById\('calloriaA11yLive'\)/);
  assert.match(runtime, /aria-live', 'polite'/);
  assert.match(runtime, /role', 'status'/);
});

test('response changes and custom radio choices are announced without intercepting input', async () => {
  const runtime = await read('js/calloria-assessment-interaction-v8182.js');
  assert.match(runtime, /root\.addEventListener\('change'/);
  assert.match(runtime, /!\['radio', 'checkbox'\]\.includes\(input\.type\)/);
  assert.match(runtime, /\[role="radio"\]/);
  assert.doesNotMatch(runtime, /preventDefault\(|stopPropagation\(/);
});

test('Next and Submit validation feedback is announced only when the same identifiable question remains', async () => {
  const runtime = await read('js/calloria-assessment-interaction-v8182.js');
  assert.match(runtime, /data-calloria-assessment-action="advance"/);
  assert.match(runtime, /didAssessmentQuestionChange\(before, after\)/);
  assert.match(runtime, /validationFeedback\(\)/);
  assert.match(runtime, /1200/);
});

test('runtime has no scoring, network or persistence responsibilities', async () => {
  const runtime = await read('js/calloria-assessment-interaction-v8182.js');
  assert.doesNotMatch(runtime, /calculateScore|gradeAssessment|localStorage|sessionStorage|fetch\s*\(|XMLHttpRequest|submitAssessment/i);
  assert.match(runtime, /MutationObserver/);
});

test('release shell loads mobile navigation, assessment, viewport and interaction layers in order', async () => {
  const html = await read('index.html');
  const nav = html.indexOf('/js/calloria-mobile-navigation-v8176.js');
  const detector = html.indexOf('/js/calloria-assessment-mobile-v8177.js');
  const viewport = html.indexOf('/js/calloria-assessment-viewport-v8181.js');
  const interaction = html.indexOf('/js/calloria-assessment-interaction-v8182.js');
  const accessibility = html.indexOf('/js/calloria-accessibility-v8178.js');
  assert.ok(nav >= 0 && detector > nav && viewport > detector && interaction > viewport && accessibility > interaction);
  assert.match(html, /CALLORIA · RELEASE v8\.18\.7/);
});
