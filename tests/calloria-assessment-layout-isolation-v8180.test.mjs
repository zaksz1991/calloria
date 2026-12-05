import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const css = await readFile(path.join(root, 'calloria-assessment-mobile-v8177.css'), 'utf8');
const js = await readFile(path.join(root, 'js', 'calloria-assessment-mobile-v8177.js'), 'utf8');
const html = await readFile(path.join(root, 'index.html'), 'utf8');

function stripComments(value) {
  return value.replace(/\/\*[\s\S]*?\*\//g, '');
}

function extractBalancedBlock(source, openingBraceIndex) {
  let depth = 0;
  for (let index = openingBraceIndex; index < source.length; index += 1) {
    if (source[index] === '{') depth += 1;
    if (source[index] === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(openingBraceIndex + 1, index);
    }
  }
  throw new Error('Unbalanced CSS block');
}

function extractMedia(source, mediaPattern) {
  const match = mediaPattern.exec(source);
  assert.ok(match, `Expected media rule: ${mediaPattern}`);
  const brace = source.indexOf('{', match.index);
  return extractBalancedBlock(source, brace);
}

const cleanCss = stripComments(css);
const mobile = extractMedia(cleanCss, /@media\s*\(max-width:\s*760px\)/);
const compact = extractMedia(cleanCss, /@media\s*\(max-width:\s*380px\)/);
const landscape = extractMedia(cleanCss, /@media\s*\(max-height:\s*520px\)\s*and\s*\(orientation:\s*landscape\)\s*and\s*\(max-width:\s*900px\)/);
const desktopBase = cleanCss.slice(0, cleanCss.indexOf('@media (max-width: 760px)'));

test('desktop base rules do not force mobile answer-grid or sticky action layouts', () => {
  assert.doesNotMatch(desktopBase, /\.calloria-assessment-options\s*\{[^}]*display:\s*grid\s*!important/s);
  assert.doesNotMatch(desktopBase, /\.calloria-assessment-option\s*\{[^}]*display:\s*flex\s*!important/s);
  assert.doesNotMatch(desktopBase, /\.calloria-assessment-actions\s*\{[^}]*position:\s*sticky/s);
  assert.doesNotMatch(desktopBase, /\.calloria-assessment-action\s*\{[^}]*min-height:\s*48px/s);
});

test('mobile breakpoint retains the stacked answer choices and touch targets', () => {
  assert.match(mobile, /\.calloria-assessment-options\s*\{[^}]*display:\s*grid\s*!important/s);
  assert.match(mobile, /grid-template-columns:\s*minmax\(0,\s*1fr\)\s*!important/);
  assert.match(mobile, /\.calloria-assessment-option\s*\{[^}]*min-height:\s*52px/s);
  assert.match(mobile, /\.calloria-assessment-actions\s*\{[^}]*position:\s*sticky/s);
  assert.match(mobile, /env\(safe-area-inset-bottom\)/);
});

test('very narrow phones keep action controls full-width', () => {
  assert.match(compact, /\.calloria-assessment-actions\s*>\s*\*\s*\{[^}]*flex-basis:\s*100%/s);
});

test('short landscape screens release the sticky action rail', () => {
  assert.match(landscape, /\.calloria-assessment-actions\s*\{[^}]*position:\s*static/s);
});

test('existing assessment detector and action semantics are unchanged', () => {
  assert.match(js, /classifyAssessmentAction/);
  assert.match(js, /shouldActivateAssessmentUI/);
  assert.match(js, /markChoiceInputs\(\)/);
  assert.match(js, /markActions\(\)/);
});

test('existing assessment CSS and runtime remain linked from the main page', () => {
  assert.match(html, /href="\/calloria-assessment-mobile-v8177\.css"/);
  assert.match(html, /src="\/js\/calloria-assessment-mobile-v8177\.js"/);
  assert.match(html, /CALLORIA · RELEASE v8\.18\.0/);
});

test('CSS braces remain balanced after the breakpoint refactor', () => {
  const withoutComments = stripComments(css);
  let depth = 0;
  for (const char of withoutComments) {
    if (char === '{') depth += 1;
    if (char === '}') depth -= 1;
    assert.ok(depth >= 0, 'Found an unexpected closing brace');
  }
  assert.equal(depth, 0);
});
