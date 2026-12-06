import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const workflowPaths = [
  '.github/workflows/calloria-production-build.yml',
  '.github/workflows/calloria-production-gate.yml'
];
const runnerPath = 'tools/calloria-node-test-diagnostic-v8172.mjs';

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8');
}

function jobBlock(source, jobName) {
  const start = source.indexOf(`  ${jobName}:`);
  assert.notEqual(start, -1, `Missing ${jobName} job`);
  const next = source.slice(start + 1).search(/^  [a-zA-Z0-9_-]+:\s*$/m);
  return source.slice(start, next === -1 ? source.length : start + 1 + next);
}

test('both release workflows run tests and production builds in separate independent jobs', () => {
  for (const file of workflowPaths) {
    const source = read(file);
    const tests = jobBlock(source, 'node-tests');
    const build = jobBlock(source, 'production-build');
    assert.match(tests, new RegExp(runnerPath.replaceAll('.', '\\.')));
    assert.match(tests, /if:\s*always\(\)/);
    assert.match(tests, /actions\/upload-artifact@v\d+/);
    assert.match(build, /npm run build/);
    assert.doesNotMatch(build, /needs:\s*\[?node-tests/);
    assert.match(source, /needs:\s*\[node-tests, source-check, production-build\]/);
  }
});

test('source-check, release summary and build artifact retention remain present', () => {
  for (const file of workflowPaths) {
    const source = read(file);
    assert.match(jobBlock(source, 'source-check'), /npm run check/);
    assert.match(jobBlock(source, 'release-gate'), /if:\s*always\(\)/);
    assert.match(jobBlock(source, 'release-gate'), /GITHUB_STEP_SUMMARY/);
    assert.match(source, /calloria-.*dist-\$\{\{ github\.run_id \}\}/);
  }
});

test('serial diagnostic runner preserves the package test file contract and strict failure exit', () => {
  const runner = read(runnerPath);
  assert.match(runner, /--test-concurrency=\$\{SERIAL_CONCURRENCY\}/);
  assert.match(runner, /const SERIAL_CONCURRENCY = 1/);
  assert.match(runner, /tests\/\*\.test\.mjs/);
  assert.match(runner, /commitment-engine-v69\.test\.cjs/);
  assert.match(runner, /if \(!aggregatePassed\) process\.exitCode = 1/);
});
