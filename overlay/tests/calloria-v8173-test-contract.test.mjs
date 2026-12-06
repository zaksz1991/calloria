import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, '..');
const replacementPreflight = path.resolve(projectRoot, 'tools/calloria-build-preflight.mjs');
const runnerSource = path.resolve(projectRoot, 'tools/calloria-node-test-diagnostic-v8172.mjs');
const UMD_LOADER = 'tests/helpers/calloria-public-umd-loader-v82018.mjs';
const expectedTestCommand = `node --import ${UMD_LOADER} --test --test-concurrency=1 tests/*.test.mjs tests/commitment-engine-v69.test.cjs`;
const requiredCheckParts = [
  'node tools/calloria-build-preflight.mjs --manifest',
  'node tools/calloria-navigation-integrity-audit.mjs',
  'node tools/calloria-v8-integration-audit.mjs',
  'node --check js/agent-handover-engine.js',
  'node --check js/agent-workload-engine.js',
  'node --check js/campaign-operations-engine.js',
  'node --check js/case-lifecycle-engine.js',
  'node --check public/commitment-engine.js',
  'node --check js/customer-continuity-engine.js',
  'node --check js/digital-customer-behaviour-engine.js',
  'node --check js/digital-live-queue-engine.js',
  'node --check js/digital-sla-engine.js',
  'node --check js/outbound-campaign-engine.js',
  'node --check public/promise-control-engine.js',
  'node --check js/supervisor-escalation-engine.js',
  'node --check js/supervisor-handover-engine.js',
  'node --check js/supervisor-queue-engine.js',
  'node --check js/voice-customer-behaviour-engine.js',
  'node --check js/social-inbox-workbench.js'
];
const expectedCheckCommand = requiredCheckParts.join(' && ');
const workflows = [
  '.github/workflows/calloria-production-build.yml',
  '.github/workflows/calloria-production-gate.yml'
];
const requiredFiles = [
  'tools/calloria-build-artifact-audit.mjs',
  'tools/calloria-navigation-integrity-audit.mjs',
  'tools/calloria-v8-integration-audit.mjs',
  'tools/calloria-node-test-diagnostic-v8172.mjs',
  UMD_LOADER,
  'tests/calloria-public-umd-loader-v82018.test.mjs',
  ...workflows,
  'build/calloria-workforce-development-suite-v8.mjs',
  'build/calloria-production-integration-gate-v8.mjs',
  'build/calloria-workforce-trend-cloud-sync-v801.mjs',
  'js/workforce-trend-cloud-sync-engine-v801.js',
  'styles/calloria-workforce-trend-cloud-sync-v801.css',
  'supabase/migrations/202611220001_calloria_workforce_trend_cloud_history.sql',
  'js/workforce-trend-cloud-sync-engine-v802.js',
  'supabase/migrations/202611220002_calloria_workforce_trend_conflict_guard.sql',
  'tests/workforce-trend-cloud-sync-v802.test.mjs',
  'js/workforce-trend-cloud-sync-engine-v803.js',
  'supabase/migrations/202611220003_calloria_workforce_trend_conflict_archive.sql',
  'tests/workforce-trend-cloud-sync-v803.test.mjs',
  'js/workforce-trend-backup-engine-v805.js',
  'tests/workforce-trend-backup-v805.test.mjs',
  'js/workforce-trend-cloud-health-engine-v806.js',
  'tests/workforce-trend-cloud-health-v806.test.mjs',
  'js/workforce-trend-cloud-remediation-engine-v807.js',
  'tests/workforce-trend-cloud-remediation-v807.test.mjs',
  'js/workforce-trend-cloud-recovery-progress-engine-v808.js',
  'tests/workforce-trend-cloud-recovery-progress-v808.test.mjs'
];
function writeFile(root, relativePath, content = '// fixture\n') {
  const full = path.join(root, relativePath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}
function validPackage() {
  return {
    name: 'calloria-fixture',
    private: true,
    type: 'module',
    engines: { node: '22.x' },
    scripts: {
      preinstall: 'node tools/calloria-build-preflight.mjs --install',
      prebuild: 'node tools/calloria-build-preflight.mjs --build && node tools/calloria-navigation-integrity-audit.mjs && node tools/calloria-v8-integration-audit.mjs',
      build: 'vite build',
      postbuild: 'node tools/calloria-build-artifact-audit.mjs',
      'verify:build-manifest': 'node tools/calloria-build-preflight.mjs --manifest',
      'verify:build-artifacts': 'node tools/calloria-build-artifact-audit.mjs',
      'verify:integration': 'node tools/calloria-v8-integration-audit.mjs',
      'verify:workforce-backup': 'node --test tests/workforce-trend-backup-v805.test.mjs',
      'verify:workforce-cloud-remediation': 'node --test tests/workforce-trend-cloud-remediation-v807.test.mjs',
      'verify:workforce-cloud-recovery-progress': 'node --test tests/workforce-trend-cloud-recovery-progress-v808.test.mjs',
      test: expectedTestCommand,
      check: expectedCheckCommand,
      dev: 'vite --host 0.0.0.0',
      preview: 'vite preview --host 0.0.0.0',
      'verify:navigation': 'node tools/calloria-navigation-integrity-audit.mjs'
    },
    dependencies: { '@supabase/supabase-js': '2.119.0', three: '0.170.0' },
    devDependencies: { esbuild: '0.25.12', vite: '6.4.5' },
    allowScripts: { 'esbuild@0.25.12': true }
  };
}
function validWorkflow() {
  return [
    'name: CALLORIA fixture workflow',
    'on:',
    '  workflow_dispatch:',
    'jobs:',
    '  verify:',
    '    steps:',
    '      - run: node tools/calloria-node-test-diagnostic-v8172.mjs',
    '      - name: Upload diagnostics',
    '        if: always()',
    '        uses: actions/upload-artifact@v7',
    '        with:',
    '          path: calloria-test-diagnostics/'
  ].join('\n') + '\n';
}
function createFixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-v8173-contract-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'tools'), { recursive: true });
  fs.copyFileSync(replacementPreflight, path.join(root, 'tools/calloria-build-preflight.mjs'));
  fs.copyFileSync(runnerSource, path.join(root, 'tools/calloria-node-test-diagnostic-v8172.mjs'));
  writeFile(root, 'package.json', `${JSON.stringify(validPackage(), null, 2)}\n`);
  writeFile(root, '.nvmrc', '22.16.0\n');
  writeFile(root, '.npmrc', 'strict-allow-scripts=true\n');
  writeFile(root, 'vercel.json', `${JSON.stringify({ installCommand: 'npm install', buildCommand: 'npm run build', outputDirectory: 'dist' }, null, 2)}\n`);
  writeFile(root, 'vite.config.js', `import { resolve } from 'node:path';\nexport default { build: { rollupOptions: { input: { main: resolve(process.cwd(), 'index.html') } } } };\n`);
  writeFile(root, 'index.html', '<!doctype html><title>fixture</title>');
  writeFile(root, UMD_LOADER, 'export {};\n');
  writeFile(root, 'tests/calloria-public-umd-loader-v82018.test.mjs', "import test from 'node:test'; import assert from 'node:assert/strict'; test('fixture loader file exists', () => assert.ok(true));\n");
  for (const file of requiredFiles) {
    if (file.endsWith('.yml')) writeFile(root, file, validWorkflow());
    else if (file === UMD_LOADER || file === 'tests/calloria-public-umd-loader-v82018.test.mjs' || file === 'tools/calloria-node-test-diagnostic-v8172.mjs') continue;
    else writeFile(root, file);
  }
  return root;
}
function runPreflight(root) {
  return spawnSync(process.execPath, ['tools/calloria-build-preflight.mjs', '--manifest'], {
    cwd: root,
    encoding: 'utf8',
    timeout: 15000,
    windowsHide: true
  });
}
test('valid package, diagnostic runner and both workflow artifact contracts pass', (t) => {
  const root = createFixture(t);
  const result = runPreflight(root);
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.match(result.stdout, /both production CI workflows/);
});
test('preflight rejects npm test command drift that would desynchronise diagnostic discovery', (t) => {
  const root = createFixture(t);
  const pkgPath = path.join(root, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  pkg.scripts.test = 'node --test tests/*.test.mjs';
  fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
  const result = runPreflight(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /package\.json script "test" must be exactly/);
});
test('preflight rejects a missing diagnostic runner before workflow execution', (t) => {
  const root = createFixture(t);
  fs.rmSync(path.join(root, 'tools/calloria-node-test-diagnostic-v8172.mjs'));
  const result = runPreflight(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Missing tools\/calloria-node-test-diagnostic-v8172\.mjs/);
});
test('preflight rejects a workflow that does not upload diagnostics after failure', (t) => {
  const root = createFixture(t);
  const workflowPath = path.join(root, workflows[1]);
  const current = fs.readFileSync(workflowPath, 'utf8').replace('if: always()', 'if: success()');
  fs.writeFileSync(workflowPath, current);
  const result = runPreflight(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /calloria-production-gate\.yml must upload calloria-test-diagnostics/);
});
test('preflight validates both production workflows independently', (t) => {
  const root = createFixture(t);
  const workflowPath = path.join(root, workflows[0]);
  const current = fs.readFileSync(workflowPath, 'utf8').replace('node tools/calloria-node-test-diagnostic-v8172.mjs', 'npm test');
  fs.writeFileSync(workflowPath, current);
  const result = runPreflight(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /calloria-production-build\.yml must execute node tools\/calloria-node-test-diagnostic-v8172\.mjs/);
});
