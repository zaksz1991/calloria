import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const runnerSource = path.resolve(here, '../tools/calloria-node-test-diagnostic-v8172.mjs');
const node = process.execPath;

function fixtureRoot() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-v8175-'));
  const tests = path.join(root, 'tests');
  fs.mkdirSync(tests, { recursive: true });
  fs.mkdirSync(path.join(root, 'tools'), { recursive: true });
  fs.copyFileSync(runnerSource, path.join(root, 'tools/runner.mjs'));
  const loader = path.join(tests, 'helpers/calloria-public-umd-loader-v82018.mjs');
  fs.mkdirSync(path.dirname(loader), { recursive: true });
  fs.writeFileSync(loader, 'export {};\n', 'utf8');
  fs.writeFileSync(path.join(tests, 'commitment-engine-v69.test.cjs'), "const test=require('node:test'); test('required cjs fixture',()=>{});\n");
  return root;
}

function execute(root, testSource, env = {}) {
  fs.writeFileSync(path.join(root, 'tests', 'a-failure.test.mjs'), testSource);
  const stepSummary = path.join(root, 'step-summary.md');
  fs.writeFileSync(stepSummary, '');
  const result = spawnSync(node, ['tools/runner.mjs'], {
    cwd: root,
    encoding: 'utf8',
    timeout: 30000,
    env: { ...process.env, NODE_TEST_CONTEXT: undefined, GITHUB_STEP_SUMMARY: stepSummary, ...env }
  });
  const outDir = path.join(root, 'calloria-test-diagnostics');
  return {
    result,
    markdown: fs.readFileSync(path.join(outDir, 'summary.md'), 'utf8'),
    stepSummary: fs.readFileSync(stepSummary, 'utf8'),
    json: JSON.parse(fs.readFileSync(path.join(outDir, 'summary.json'), 'utf8'))
  };
}

test('v8.17.5 adds bounded failure excerpts to GITHUB_STEP_SUMMARY', (t) => {
  const root = fixtureRoot();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const source = "import test from 'node:test'; import assert from 'node:assert/strict'; test('v8175 distinctive failing test name',()=>assert.equal('actual','expected','v8175 distinctive assertion marker'));\n";
  const out = execute(root, source);
  assert.equal(out.result.status, 1);
  assert.match(out.stepSummary, /v8175 distinctive failing test name/);
  assert.match(out.stepSummary, /v8175 distinctive assertion marker/);
  assert.match(out.markdown, /Failure evidence \(redacted excerpts\)/);
  assert.ok(out.stepSummary.length < 16000, `summary unexpectedly large: ${out.stepSummary.length}`);
  assert.equal(out.json.results[0].passed, false);
  assert.match(out.json.results[0].failureExcerpt, /v8175 distinctive assertion marker/);
});

test('v8.17.5 keeps the aggregate test suite as a failing production gate', (t) => {
  const root = fixtureRoot();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const source = "import test from 'node:test'; import assert from 'node:assert/strict'; test('must remain red',()=>assert.equal(1,2,'must remain a failure'));\n";
  const out = execute(root, source);
  assert.equal(out.result.status, 1);
  assert.equal(out.json.aggregatePassed, false);
  assert.match(out.markdown, /Aggregate suite: FAIL/);
});

test('v8.17.5 does not publish environment secrets in failure excerpts', (t) => {
  const root = fixtureRoot();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const source = "import test from 'node:test'; import assert from 'node:assert/strict'; test('redact test',()=>assert.equal(process.env.CALLORIA_DIAG_TEST_SECRET,'wrong','unique-v8175-secret-marker'));\n";
  const secret = 'unique-v8175-secret-value-abcdef';
  const out = execute(root, source, { CALLORIA_DIAG_TEST_SECRET: secret });
  assert.equal(out.result.status, 1);
  assert.doesNotMatch(out.markdown, new RegExp(secret));
  assert.doesNotMatch(out.stepSummary, new RegExp(secret));
  assert.match(out.stepSummary, /\[REDACTED\]/);
});
