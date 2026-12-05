import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  normaliseAssessmentFocusSignature,
  shouldTransferAssessmentFocus
} from '../js/calloria-assessment-focus-core-v8183.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFile(path.join(root, name), 'utf8');

test('normalises focus signatures and removes zero-width characters', () => {
  assert.equal(normaliseAssessmentFocusSignature('  Question\u200b   2  '), 'Question 2');
});

test('focus transfers only after a keyboard-initiated assessment advance', () => {
  assert.equal(shouldTransferAssessmentFocus({ keyboardInitiated: true, assessmentActive: true, before: 'Question 1', after: 'Question 2' }), true);
  assert.equal(shouldTransferAssessmentFocus({ keyboardInitiated: false, assessmentActive: true, before: 'Question 1', after: 'Question 2' }), false);
});

test('focus does not transfer when assessment mode is inactive', () => {
  assert.equal(shouldTransferAssessmentFocus({ keyboardInitiated: true, assessmentActive: false, before: 'Question 1', after: 'Question 2' }), false);
});

test('focus does not transfer when question signatures are missing or unchanged', () => {
  assert.equal(shouldTransferAssessmentFocus({ keyboardInitiated: true, assessmentActive: true, before: '', after: 'Question 2' }), false);
  assert.equal(shouldTransferAssessmentFocus({ keyboardInitiated: true, assessmentActive: true, before: 'Question 1', after: 'Question 1' }), false);
});

test('focus transfer requires a genuinely different identifiable question', () => {
  assert.equal(shouldTransferAssessmentFocus({ keyboardInitiated: true, assessmentActive: true, before: ' Question 1 ', after: ' Question 2 ' }), true);
  assert.equal(shouldTransferAssessmentFocus({ keyboardInitiated: true, assessmentActive: true, before: 'Question 1', after: '   ' }), false);
});

test('runtime handles keyboard activation only and does not intercept navigation', async () => {
  const runtime = await read('js/calloria-assessment-focus-v8183.js');
  assert.match(runtime, /event\.detail !== 0/);
  assert.match(runtime, /data-calloria-assessment-action="advance"/);
  assert.doesNotMatch(runtime, /preventDefault\(|stopPropagation\(/);
});

test('runtime moves focus to the new question heading and keeps it out of tab order', async () => {
  const runtime = await read('js/calloria-assessment-focus-v8183.js');
  assert.match(runtime, /legend, h1, h2, h3, h4, \[role="heading"\]/);
  assert.match(runtime, /setAttribute\('tabindex', '-1'\)/);
  assert.match(runtime, /focus\(\{ preventScroll: true \}\)/);
});

test('runtime is scoped to recruitment assessment state and cleans up on exit', async () => {
  const runtime = await read('js/calloria-assessment-focus-v8183.js');
  assert.match(runtime, /calloria-mobile-assessment-ready/);
  assert.match(runtime, /bodyObserver/);
  assert.match(runtime, /clearPending\(\)/);
});

test('runtime remains free of scoring, network and persistence responsibilities', async () => {
  const runtime = await read('js/calloria-assessment-focus-v8183.js');
  assert.doesNotMatch(runtime, /calculateScore|gradeAssessment|localStorage|sessionStorage|fetch\s*\(|XMLHttpRequest|submitAssessment/i);
});

test('focus transfer suppresses the duplicate v8.18.2 live announcement only during keyboard advance', async () => {
  const runtime = await read('js/calloria-assessment-interaction-v8182.js');
  assert.match(runtime, /root\.dataset\.calloriaKeyboardAdvance !== 'true'/);
  const html = await read('index.html');
  const interaction = html.indexOf('/js/calloria-assessment-interaction-v8182.js');
  const focus = html.indexOf('/js/calloria-assessment-focus-v8183.js');
  const accessibility = html.indexOf('/js/calloria-accessibility-v8178.js');
  assert.ok(interaction >= 0 && focus > interaction && accessibility > focus);
  assert.match(html, /CALLORIA · RELEASE v8\.18\.9/);
});
