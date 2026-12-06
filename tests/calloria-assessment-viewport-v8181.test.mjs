import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = await readFile(path.join(root, 'index.html'), 'utf8');
const css = await readFile(path.join(root, 'calloria-assessment-mobile-v8177.css'), 'utf8');
const runtime = await readFile(path.join(root, 'js', 'calloria-assessment-viewport-v8181.js'), 'utf8');

function getMediaBlock(source, expression) {
  const match = expression.exec(source);
  assert.ok(match, `Missing expected media rule ${expression}`);
  const start = source.indexOf('{', match.index);
  let depth = 0;
  for (let i = start; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    if (source[i] === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(start + 1, i);
    }
  }
  throw new Error('Unbalanced CSS media block');
}

test('viewport coordinator is loaded after the assessment detector', () => {
  const detector = html.indexOf('/js/calloria-assessment-mobile-v8177.js');
  const coordinator = html.indexOf('/js/calloria-assessment-viewport-v8181.js');
  assert.ok(detector >= 0 && coordinator > detector);
  assert.match(html, /CALLORIA · RELEASE v8\.19\.2/);
});

test('virtual keyboard measurement uses VisualViewport with a conservative threshold', () => {
  assert.match(runtime, /window\.visualViewport/);
  assert.match(runtime, /visualViewport\.height/);
  assert.match(runtime, /rawInset\s*>\s*96/);
  assert.match(runtime, /Math\.min\(420/);
});

test('sticky action rail height is measured and observed for dynamic changes', () => {
  assert.match(runtime, /getBoundingClientRect\(\)/);
  assert.match(runtime, /new ResizeObserver\(scheduleMeasure\)/);
  assert.match(runtime, /attributeFilter:\s*\['class', 'hidden', 'aria-hidden'\]/);
  assert.match(runtime, /--calloria-assessment-action-rail-height/);
});

test('keyboard and rail measurements are cleared outside mobile assessment mode', () => {
  assert.match(runtime, /if \(!isAssessment\(\) \|\| !isMobile\(\)\)/);
  assert.match(runtime, /removeProperty\('--calloria-assessment-keyboard-inset'\)/);
  assert.match(runtime, /removeAttribute\('data-calloria-assessment-keyboard-open'\)/);
});

test('mobile sticky rail follows the measured keyboard inset', () => {
  assert.match(css, /@media\s*\(max-width:\s*760px\)[\s\S]*?\.calloria-assessment-actions\s*\{[^}]*bottom:\s*var\(--calloria-assessment-keyboard-inset,\s*0px\)/s);
});

test('question and view scrolling reserve measured clearance', () => {
  assert.match(css, /scroll-padding-bottom:\s*var\(--calloria-assessment-scroll-clearance,\s*110px\)/);
  assert.match(css, /scroll-margin-bottom:\s*var\(--calloria-assessment-scroll-clearance,\s*110px\)/);
});

test('viewport coordinator does not modify answer scoring or assessment decisions', () => {
  assert.doesNotMatch(runtime, /calculateScore|gradeAssessment|localStorage|sessionStorage|fetch\s*\(|XMLHttpRequest|submitAssessment/i);
  assert.match(runtime, /calloria-mobile-assessment-ready/);
});

test('CSS braces remain balanced', () => {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let depth = 0;
  for (const char of stripped) {
    if (char === '{') depth += 1;
    if (char === '}') depth -= 1;
    assert.ok(depth >= 0, 'Unexpected closing brace');
  }
  assert.equal(depth, 0);
});
