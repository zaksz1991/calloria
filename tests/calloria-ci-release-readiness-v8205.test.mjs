import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const workflows = [
  '.github/workflows/calloria-production-build.yml',
  '.github/workflows/calloria-production-gate.yml'
];
const runnerPath = 'tools/calloria-node-test-diagnostic-v8172.mjs';

function read(file) {
  return fs.readFileSync(path.join(root, file), 'utf8');
}

function getJob(source, name) {
  const start = source.indexOf(`  ${name}:`);
  assert.notEqual(start, -1, `Missing workflow job: ${name}`);
  const rest = source.slice(start + 1);
  const next = rest.search(/^  [a-zA-Z0-9_-]+:\s*$/m);
  return source.slice(start, next < 0 ? source.length : start + 1 + next);
}

test('both release workflows use the same Node 22 pin and npm 11 install policy in every job', () => {
  for (const file of workflows) {
    const source = read(file);
    const jobNames = ['node-tests', 'source-check', 'production-build'];
    for (const name of jobNames) {
      const job = getJob(source, name);
      assert.match(job, /node-version-file:\s*\.nvmrc/);
      assert.match(job, /npm install --global npm@11/);
      assert.match(job, /npm install --no-audit --no-fund/);
    }
  }
});

test('all three release checks run independently and the final gate requires every check', () => {
  for (const file of workflows) {
    const source = read(file);
    const tests = getJob(source, 'node-tests');
    const sourceCheck = getJob(source, 'source-check');
    const build = getJob(source, 'production-build');
    const releaseGate = getJob(source, 'release-gate');
    assert.match(tests, new RegExp(runnerPath.replaceAll('.', '\\.')));
    assert.match(tests, /if:\s*always\(\)/);
    assert.match(tests, /actions\/upload-artifact@v\d+/);
    assert.match(sourceCheck, /npm run check/);
    assert.match(build, /npm run build/);
    assert.doesNotMatch(tests, /needs:/);
    assert.doesNotMatch(sourceCheck, /needs:/);
    assert.doesNotMatch(build, /needs:/);
    assert.match(releaseGate, /if:\s*always\(\)/);
    assert.match(source, /needs:\s*\[node-tests, source-check, production-build\]/);
    assert.match(releaseGate, /NODE_TESTS_RESULT/);
    assert.match(releaseGate, /SOURCE_CHECK_RESULT/);
    assert.match(releaseGate, /PRODUCTION_BUILD_RESULT/);
  }
});

test('diagnostic runner serializes the aggregate suite, exposes bounded failure evidence and remains strict', () => {
  const runner = read(runnerPath);
  assert.match(runner, /const SERIAL_CONCURRENCY = 1/);
  assert.match(runner, /--test-concurrency=\$\{SERIAL_CONCURRENCY\}/);
  assert.match(runner, /appendFailureEvidence/);
  assert.match(runner, /remainingChars = 12000/);
  assert.match(runner, /GITHUB_STEP_SUMMARY/);
  assert.match(runner, /if \(!aggregatePassed\) process\.exitCode = 1/);
  assert.match(runner, /tests\/\*\.test\.mjs/);
  assert.match(runner, /commitment-engine-v69\.test\.cjs/);
});
