import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const runnerPath = path.resolve(here, '../tools/calloria-node-test-diagnostic-v8172.mjs');
const runnerSource = fs.readFileSync(runnerPath, 'utf8');

function createFailingFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-public-diagnostics-'));
  const tests = path.join(root, 'tests');
  fs.mkdirSync(tests, { recursive: true });
  const loader = path.join(tests, 'helpers', 'calloria-public-umd-loader-v82018.mjs');
  fs.mkdirSync(path.dirname(loader), { recursive: true });
  fs.writeFileSync(loader, 'export {};\n', 'utf8');
  fs.writeFileSync(path.join(tests, 'a.test.mjs'), [
    "import test from 'node:test';",
    "import assert from 'node:assert/strict';",
    "test('known diagnostic failure', () => { assert.equal(1, 2, 'password=fixture-secret-2026'); });"
  ].join(' ') + '\n');
  fs.writeFileSync(path.join(tests, 'commitment-engine-v69.test.cjs'), [
    "const test = require('node:test');",
    "const assert = require('node:assert/strict');",
    "test('CJS compatibility', () => assert.equal(2, 2));"
  ].join(' ') + '\n');
  return root;
}

function runFailureFixture(root) {
  const summaryPath = path.join(root, 'github-step-summary.md');
  const env = {
    ...process.env,
    CALLORIA_TEST_DIAGNOSTICS_DIR: 'diag',
    CALLORIA_TEST_FILE_TIMEOUT_MS: '5000',
    CALLORIA_AGGREGATE_TEST_TIMEOUT_MS: '10000',
    CI_TEST_PASSWORD: 'fixture-secret-2026',
    GITHUB_STEP_SUMMARY: summaryPath
  };
  delete env.NODE_TEST_CONTEXT;
  const result = spawnSync(process.execPath, [runnerPath], {
    cwd: root,
    encoding: 'utf8',
    timeout: 15000,
    maxBuffer: 8 * 1024 * 1024,
    env
  });
  return { result, summaryPath };
}

test('diagnostic runner exposes a bounded redacted failure excerpt in the GitHub job summary', () => {
  assert.match(runnerSource, /appendFailureEvidence/);
  assert.match(runnerSource, /GITHUB_STEP_SUMMARY/);
  assert.match(runnerSource, /remainingChars = 12000/);
  assert.match(runnerSource, /Failure evidence \(redacted excerpts\)/);
});

test('isolated test failure appears in job summary without leaking fixture secrets', () => {
  const root = createFailingFixture();
  try {
    const { result, summaryPath } = runFailureFixture(root);
    assert.equal(result.error, undefined, result.error?.message);
    assert.equal(result.status, 1, result.stdout || result.stderr);
    const summary = fs.readFileSync(summaryPath, 'utf8');
    assert.match(summary, /Failure evidence \(redacted excerpts\)/);
    assert.match(summary, /tests\/a\.test\.mjs/);
    assert.match(summary, /AssertionError/);
    assert.match(summary, /\[REDACTED\]/);
    assert.doesNotMatch(summary, /fixture-secret-2026/);
    assert.ok(summary.length < 16000, `Summary was unexpectedly large: ${summary.length}`);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
