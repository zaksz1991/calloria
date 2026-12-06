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
const UMD_LOADER = 'helpers/calloria-public-umd-loader-v82018.mjs';

function writeFixtureLoader(testsRoot) {
  const loaderPath = path.join(testsRoot, UMD_LOADER);
  fs.mkdirSync(path.dirname(loaderPath), { recursive: true });
  // These isolated fixtures contain only ESM/CJS Node tests, so an empty
  // preload module is sufficient. Production still uses the real loader.
  fs.writeFileSync(loaderPath, 'export {};\n', 'utf8');
}

function createFixture({ failing = false } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-ci-test-gate-'));
  const tests = path.join(root, 'tests');
  fs.mkdirSync(tests, { recursive: true });
  writeFixtureLoader(tests);
  fs.writeFileSync(path.join(tests, 'a.test.mjs'), failing
    ? "import test from 'node:test'; import assert from 'node:assert/strict'; test('fails predictably', () => { console.log('password=fixture-secret-2026'); assert.equal(1, 2); });\n"
    : "import test from 'node:test'; import assert from 'node:assert/strict'; test('passes', () => assert.equal(1, 1));\n");
  fs.writeFileSync(path.join(tests, 'commitment-engine-v69.test.cjs'),
    "const test = require('node:test'); const assert = require('node:assert/strict'); test('CJS compatibility', () => assert.equal(2, 2));\n");
  return root;
}

function executeFixture(root) {
  const env = {
    ...process.env,
    CALLORIA_TEST_DIAGNOSTICS_DIR: 'diag',
    CALLORIA_TEST_FILE_TIMEOUT_MS: '5000',
    CALLORIA_AGGREGATE_TEST_TIMEOUT_MS: '10000',
    CI_TEST_PASSWORD: 'fixture-secret-2026'
  };
  delete env.NODE_TEST_CONTEXT;
  return spawnSync(process.execPath, [runnerPath], {
    cwd: root,
    encoding: 'utf8',
    timeout: 15000,
    maxBuffer: 8 * 1024 * 1024,
    env
  });
}

test('production diagnostic runner pins cross-file test concurrency to one', () => {
  assert.match(runnerSource, /--test-concurrency=\$\{SERIAL_CONCURRENCY\}/);
  assert.match(runnerSource, /const SERIAL_CONCURRENCY = 1/);
  assert.match(runnerSource, /tests\/\*\.test\.mjs/);
  assert.match(runnerSource, /commitment-engine-v69\.test\.cjs/);
});

test('serial aggregate success produces summary and aggregate log', () => {
  const root = createFixture();
  try {
    const result = executeFixture(root);
    assert.equal(result.error, undefined, result.error?.message);
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const out = path.join(root, 'diag');
    const summary = JSON.parse(fs.readFileSync(path.join(out, 'summary.json'), 'utf8'));
    assert.equal(summary.aggregatePassed, true);
    assert.equal(summary.concurrency, 1);
    assert.equal(summary.totalFiles, 2);
    assert.match(fs.readFileSync(path.join(out, 'aggregate-test-run.log'), 'utf8'), /--test-concurrency=1/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('serial aggregate failure stays red and isolates the individual failing file', () => {
  const root = createFixture({ failing: true });
  try {
    const result = executeFixture(root);
    assert.equal(result.error, undefined, result.error?.message);
    assert.equal(result.status, 1, result.stdout);
    const out = path.join(root, 'diag');
    const summary = JSON.parse(fs.readFileSync(path.join(out, 'summary.json'), 'utf8'));
    assert.equal(summary.aggregatePassed, false);
    assert.equal(summary.isolatedFilesFailed, 1);
    assert.equal(summary.results.find((entry) => entry.file === 'tests/a.test.mjs')?.passed, false);
    const failedLog = fs.readFileSync(path.join(out, '001-a.test.mjs.log'), 'utf8');
    assert.match(failedLog, /Expected values to be strictly equal/);
    assert.doesNotMatch(failedLog, /fixture-secret-2026/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
