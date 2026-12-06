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

function makeFixture({ failing = false } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-v8174-'));
  const tests = path.join(root, 'tests');
  fs.mkdirSync(tests, { recursive: true });
  fs.mkdirSync(path.join(root, 'tools'), { recursive: true });
  fs.copyFileSync(runnerSource, path.join(root, 'tools/runner.mjs'));
  const loader = path.join(tests, 'helpers/calloria-public-umd-loader-v82018.mjs');
  fs.mkdirSync(path.dirname(loader), { recursive: true });
  fs.writeFileSync(loader, 'export {};\n', 'utf8');
  fs.writeFileSync(path.join(tests, 'a-fixture.test.mjs'), failing
    ? "import test from 'node:test'; import assert from 'node:assert/strict'; test('fixture exposes the failed assertion', () => { assert.equal(2, 1, 'fixture assertion marker'); });\n"
    : "import test from 'node:test'; import assert from 'node:assert/strict'; test('fixture passes', () => assert.equal(2, 2));\n");
  fs.writeFileSync(path.join(tests, 'commitment-engine-v69.test.cjs'), "const test = require('node:test'); const assert = require('node:assert/strict'); test('required CJS fixture passes', () => assert.equal(true, true));\n");
  return root;
}

function runFixture(root, env = {}) {
  const stepSummary = path.join(root, 'step-summary.md');
  fs.writeFileSync(stepSummary, '');
  const result = spawnSync(node, ['tools/runner.mjs'], {
    cwd: root,
    encoding: 'utf8',
    timeout: 30000,
    env: { ...process.env, NODE_TEST_CONTEXT: undefined, GITHUB_STEP_SUMMARY: stepSummary, ...env }
  });
  const out = path.join(root, 'calloria-test-diagnostics');
  return {
    result,
    markdown: fs.readFileSync(path.join(out, 'summary.md'), 'utf8'),
    stepSummary: fs.readFileSync(stepSummary, 'utf8'),
    json: JSON.parse(fs.readFileSync(path.join(out, 'summary.json'), 'utf8')),
    out
  };
}

test('v8.17.4 publishes the exact failing test excerpt into the job summary', (t) => {
  const root = makeFixture({ failing: true });
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const { result, markdown, stepSummary, json } = runFixture(root);
  assert.equal(result.status, 1);
  assert.match(markdown, /Failure evidence \(redacted excerpts\)/);
  assert.match(markdown, /a-fixture\.test\.mjs/);
  assert.match(markdown, /fixture exposes the failed assertion/);
  assert.match(markdown, /fixture assertion marker/);
  assert.match(stepSummary, /fixture assertion marker/);
  assert.equal(json.aggregatePassed, false);
  assert.equal(json.isolatedFilesFailed, 1);
});

test('v8.17.4 publishes aggregate-only failures without claiming per-file failures', (t) => {
  const root = makeFixture();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const { markdown, json } = runFixture(root);
  assert.match(markdown, /Aggregate suite: PASS/);
  assert.equal(json.aggregatePassed, true);
  assert.equal(json.isolationPerformed, false);
});

test('v8.17.4 redacts environment secrets from public job summaries', (t) => {
  const root = makeFixture({ failing: true });
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.writeFileSync(path.join(root, 'tests', 'a-fixture.test.mjs'), "import test from 'node:test'; import assert from 'node:assert/strict'; test('secret redaction fixture', () => { assert.equal(process.env.CALLORIA_DIAG_TEST_SECRET, 'safe-value'); });\n");
  const { markdown, stepSummary } = runFixture(root, { CALLORIA_DIAG_TEST_SECRET: 'unique-secret-fixture-token-99' });
  assert.doesNotMatch(markdown, /unique-secret-fixture-token-99/);
  assert.doesNotMatch(stepSummary, /unique-secret-fixture-token-99/);
  assert.match(markdown, /\[REDACTED\]/);
});
