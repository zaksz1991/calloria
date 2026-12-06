import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const thisFile = fileURLToPath(import.meta.url);
const repoRoot = path.resolve(path.dirname(thisFile), '..');
const runner = path.join(repoRoot, 'tools', 'calloria-node-test-diagnostic-v8172.mjs');
const fixtures = path.join(path.dirname(thisFile), 'fixtures', 'diagnostic-v8172');
const UMD_LOADER = 'helpers/calloria-public-umd-loader-v82018.mjs';

function makeFixtureRepo(fixtureNames) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-diagnostic-v8172-'));
  const testsRoot = path.join(temp, 'tests');
  fs.mkdirSync(testsRoot, { recursive: true });
  const loaderPath = path.join(testsRoot, UMD_LOADER);
  fs.mkdirSync(path.dirname(loaderPath), { recursive: true });
  // Fixture tests are plain ESM/CJS; they do not need the production UMD bridge.
  fs.writeFileSync(loaderPath, 'export {};\n', 'utf8');
  for (const name of fixtureNames) {
    fs.copyFileSync(path.join(fixtures, name), path.join(testsRoot, name));
  }
  return temp;
}

function runFixtureRepo(temp) {
  const env = { ...process.env, CALLORIA_TEST_DIAGNOSTICS_DIR: 'diagnostics' };
  delete env.NODE_TEST_CONTEXT;
  delete env.GITHUB_STEP_SUMMARY;
  return spawnSync(process.execPath, [runner], {
    cwd: temp,
    encoding: 'utf8',
    timeout: 30000,
    maxBuffer: 8 * 1024 * 1024,
    env
  });
}

test('v8.17.2 diagnostic runner preserves an aggregate pass and writes summary', () => {
  const temp = makeFixtureRepo(['pass-a.test.mjs', 'pass-b.test.mjs', 'commitment-engine-v69.test.cjs']);
  try {
    const result = runFixtureRepo(temp);
    assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
    const summary = JSON.parse(fs.readFileSync(path.join(temp, 'diagnostics', 'summary.json'), 'utf8'));
    assert.equal(summary.aggregatePassed, true);
    assert.equal(summary.totalFiles, 3);
    assert.equal(summary.isolationPerformed, false);
    assert.equal(fs.existsSync(path.join(temp, 'diagnostics', 'aggregate-test-run.log')), true);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});

test('v8.17.2 diagnostic runner isolates failed aggregate and identifies exact failing test file', () => {
  const temp = makeFixtureRepo(['pass-a.test.mjs', 'fail-a.test.mjs', 'commitment-engine-v69.test.cjs']);
  try {
    const result = runFixtureRepo(temp);
    assert.equal(result.status, 1, `${result.stdout}\n${result.stderr}`);
    const summary = JSON.parse(fs.readFileSync(path.join(temp, 'diagnostics', 'summary.json'), 'utf8'));
    assert.equal(summary.aggregatePassed, false);
    assert.equal(summary.isolationPerformed, true);
    assert.equal(summary.totalFiles, 3);
    assert.equal(summary.isolatedFilesPassed, 2);
    assert.equal(summary.isolatedFilesFailed, 1);
    const failed = summary.results.filter((item) => !item.passed);
    assert.equal(failed.length, 1);
    assert.equal(failed[0].file, 'tests/fail-a.test.mjs');
    const isolatedLog = fs.readFileSync(path.join(temp, 'diagnostics', failed[0].log), 'utf8');
    assert.match(isolatedLog, /diagnostic fixture failure is identified/);
    assert.match(isolatedLog, /AssertionError/);
    const markdown = fs.readFileSync(path.join(temp, 'diagnostics', 'summary.md'), 'utf8');
    assert.match(markdown, /tests\/fail-a\.test\.mjs/);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});

test('both production workflows invoke diagnostics and upload artifacts without bypassing build gates', () => {
  const buildWorkflow = fs.readFileSync(path.join(repoRoot, '.github', 'workflows', 'calloria-production-build.yml'), 'utf8');
  const gateWorkflow = fs.readFileSync(path.join(repoRoot, '.github', 'workflows', 'calloria-production-gate.yml'), 'utf8');
  for (const [name, workflow] of [['production build', buildWorkflow], ['production regression gate', gateWorkflow]]) {
    assert.match(workflow, /node tools\/calloria-node-test-diagnostic-v8172\.mjs/, `${name} must use v8.17.2 runner`);
    assert.match(workflow, /if: always\(\)[\s\S]*?uses: actions\/upload-artifact@v7/, `${name} must upload diagnostics even after failure`);
    assert.doesNotMatch(workflow, /run:\s*npm test\s*$/m, `${name} must not retain the opaque npm test step`);
    assert.match(workflow, /run: npm run build/, `${name} must preserve the production build gate`);
  }
  assert.match(gateWorkflow, /run: npm run check/);
  assert.match(gateWorkflow, /dist\/assets\/models\/characters\/agents\/male-agent\.glb/);
  assert.match(gateWorkflow, /-lt 16/);
  assert.match(buildWorkflow, /npm install --global npm@11/);
});
