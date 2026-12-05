import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  normaliseAssessmentActionLabel,
  classifyAssessmentAction,
  shouldActivateAssessmentUI,
  findSmallestChoiceGroupPath,
  countAssessmentActions
} from '../js/calloria-assessment-mobile-core-v8177.mjs';

const root = new URL('..', import.meta.url);
const read = (name) => readFile(new URL(name, root), 'utf8');

test('normalises whitespace and common action icon characters', () => {
  assert.equal(normaliseAssessmentActionLabel('  ←  Next   question  '), 'Next question');
});

test('classifies backward navigation controls', () => {
  for (const label of ['Back', 'Previous', 'Prev question']) {
    assert.equal(classifyAssessmentAction(label), 'back');
  }
});

test('classifies forward and completion controls', () => {
  for (const label of ['Next', 'Continue', 'Submit assessment', 'Finish', 'Complete', 'Proceed', 'Review answers']) {
    assert.equal(classifyAssessmentAction(label), 'advance');
  }
});

test('does not misclassify unrelated buttons as assessment navigation', () => {
  for (const label of ['Save draft', 'Open menu', 'Call supervisor', 'Start shift', 'Cancel']) {
    assert.equal(classifyAssessmentAction(label), 'none');
  }
});

test('explicit assessment mode activates the mobile adapter without requiring markup heuristics', () => {
  assert.equal(shouldActivateAssessmentUI({ explicitMode: true }), true);
});

test('assessment markers plus question content activate the adapter', () => {
  assert.equal(shouldActivateAssessmentUI({ markerCount: 1, hasQuestionCue: true }), true);
});

test('question cue, multiple choices and a navigation action activate the adapter', () => {
  assert.equal(shouldActivateAssessmentUI({ hasQuestionCue: true, choiceCount: 4, actionCount: 1 }), true);
});

test('isolated markers do not activate the adapter on unrelated pages', () => {
  assert.equal(shouldActivateAssessmentUI({ markerCount: 1 }), false);
});

test('a single radio/checkbox input is not treated as an answer set', () => {
  assert.equal(shouldActivateAssessmentUI({ hasQuestionCue: true, choiceCount: 1, actionCount: 1 }), false);
});

test('finds the smallest safe ancestor with a complete answer set', () => {
  assert.equal(findSmallestChoiceGroupPath([1, 4, 4, 9]), 1);
  assert.equal(findSmallestChoiceGroupPath([1, 1, 1]), -1);
  assert.equal(findSmallestChoiceGroupPath([13, 16]), -1);
});

test('counts only recognised assessment action controls', () => {
  assert.equal(countAssessmentActions(['Back', 'Next', 'Save', 'Submit']), 3);
});

test('index includes the assessment stylesheet and preserves the current app entry points', async () => {
  const html = await read('index.html');
  assert.match(html, /href="\/calloria-assessment-mobile-v8177\.css"/);
  assert.match(html, /src="\/js\/main\.js"/);
  assert.match(html, /src="\/js\/calloria-mobile-navigation-v8176\.js"/);
  assert.match(html, /src="\/js\/calloria-assessment-mobile-v8177\.js"/);
  assert.match(html, /CALLORIA · RELEASE v8\.18\.5/);
});

test('assessment runtime is loaded after the existing main and mobile navigation modules', async () => {
  const html = await read('index.html');
  const main = html.indexOf('src="/js/main.js"');
  const nav = html.indexOf('src="/js/calloria-mobile-navigation-v8176.js"');
  const assessment = html.indexOf('src="/js/calloria-assessment-mobile-v8177.js"');
  assert.ok(main >= 0 && nav > main && assessment > nav);
});

test('runtime observes dynamic assessment content and body mode changes', async () => {
  const js = await read('js/calloria-assessment-mobile-v8177.js');
  assert.match(js, /new MutationObserver/);
  assert.match(js, /calloria-assessment-mode/);
  assert.match(js, /calloria-mobile-assessment-ready/);
  assert.match(js, /markChoiceInputs/);
  assert.match(js, /markActions/);
  assert.match(js, /previousExplicitMode/);
  assert.match(js, /window\.CSS\.escape/);
});

test('CSS stacks answer choices and creates touch-sized answer labels', async () => {
  const css = await read('calloria-assessment-mobile-v8177.css');
  assert.match(css, /grid-template-columns:\s*minmax\(0,\s*1fr\)/);
  assert.match(css, /min-height:\s*52px/);
  assert.match(css, /calloria-assessment-option/);
});

test('CSS keeps assessment actions visible with safe-area handling on phones', async () => {
  const css = await read('calloria-assessment-mobile-v8177.css');
  assert.match(css, /position:\s*sticky/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /max-width:\s*760px/);
});

test('CSS restores ordinary document flow in short landscape screens', async () => {
  const css = await read('calloria-assessment-mobile-v8177.css');
  assert.match(css, /max-height:\s*520px/);
  assert.match(css, /orientation:\s*landscape/);
  assert.match(css, /position:\s*static/);
});
