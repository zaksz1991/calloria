import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const nodePin = (await readFile(new URL('../.nvmrc', import.meta.url), 'utf8')).trim();
const loaderPath = new URL('./helpers/calloria-public-umd-loader-v82018.mjs', import.meta.url);
const loaderSource = await readFile(loaderPath, 'utf8');
const diagnosticSource = await readFile(new URL('../tools/calloria-node-test-diagnostic-v8172.mjs', import.meta.url), 'utf8');
const preflightSource = await readFile(new URL('../tools/calloria-build-preflight.mjs', import.meta.url), 'utf8');
function commandContainsInOrder(command, fragments) {
  if (typeof command !== 'string') return false;
  let cursor = -1;
  for (const fragment of fragments) { cursor = command.indexOf(fragment, cursor + 1); if (cursor < 0) return false; }
  return true;
}
function parseVersion(value) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(value);
  assert.ok(match, `Expected a complete semantic version, received: ${value}`);
  return match.slice(1).map(Number);
}
function compareVersions(left, right) {
  for (let index = 0; index < 3; index += 1) if (left[index] !== right[index]) return left[index] - right[index];
  return 0;
}
function assertPinnedNodeSatisfiesEngine(pin, range) {
  const pinned = parseVersion(pin);
  const majorRange = /^(\d+)\.x$/.exec(range);
  if (majorRange) { assert.equal(pinned[0], Number(majorRange[1]), 'Node pin must match the declared major-version engine range'); return; }
  const minimumRange = /^>=\s*(\d+)\.(\d+)\.(\d+)$/.exec(range);
  if (minimumRange) { assert.ok(compareVersions(pinned, minimumRange.slice(1).map(Number)) >= 0, 'Pinned Node version must satisfy the declared minimum engine version'); return; }
  assert.fail(`Unsupported Node engine range in manifest: ${range}`);
}
test('manifest identifies the private ESM CALLORIA application', () => {
  assert.equal(manifest.name, 'calloria-contact-centre-simulator');
  assert.equal(manifest.version, '0.3.0');
  assert.equal(manifest.private, true);
  assert.equal(manifest.type, 'module');
});
test('production, development and preview commands retain the Vite contract', () => {
  assert.equal(manifest.scripts.build, 'vite build');
  assert.equal(manifest.scripts.dev, 'vite --host 0.0.0.0');
  assert.equal(manifest.scripts.preview, 'vite preview --host 0.0.0.0');
  assert.equal(manifest.scripts.preinstall, 'node tools/calloria-build-preflight.mjs --install');
  assert.equal(manifest.scripts.prebuild, 'node tools/calloria-build-preflight.mjs --build && node tools/calloria-navigation-integrity-audit.mjs && node tools/calloria-v8-integration-audit.mjs');
  assert.equal(manifest.scripts.postbuild, 'node tools/calloria-build-artifact-audit.mjs');
});
test('source-check script runs repository audits followed by the legacy syntax matrix', () => {
  const required = [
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
    'node --check js/social-inbox-workbench.js',
  ];
  assert.ok(commandContainsInOrder(manifest.scripts.check, required), 'check must run all source audits and syntax targets in the declared order');
  assert.equal(manifest.scripts.check.split(' && ').length, required.length, 'check must not silently omit or duplicate matrix commands');
});

test('test command preloads the UMD loader before the serial Node test runner', () => {
  const parts = String(manifest.scripts.test ?? '').trim().split(/\s+/);
  assert.deepEqual(parts.slice(0, 5), ['node', '--import', 'tests/helpers/calloria-public-umd-loader-v82018.mjs', '--test', '--test-concurrency=1']);
  assert.ok(parts.includes('tests/*.test.mjs'), 'ESM test wildcard must remain enabled');
  assert.ok(parts.includes('tests/commitment-engine-v69.test.cjs'), 'CommonJS commitment tests must remain enabled');
});
test('the allowlisted test-only UMD loader is narrow and Node 22 hook based', () => {
  assert.match(loaderSource, /registerHooks/);
  assert.match(loaderSource, /public\/agent-workbench-engine\.js/);
  assert.match(loaderSource, /public\/performance-career-engine\.js/);
  assert.doesNotMatch(loaderSource, /public\/\*\.js/);
});
test('diagnostic aggregate and isolated runs both preload the same UMD loader', () => {
  assert.ok(diagnosticSource.includes("const aggregateArgs = ['--import', umdTestLoader, '--test'"));
  assert.ok(diagnosticSource.includes("const isolatedArgs = ['--import', umdTestLoader, '--test', '--test-reporter=spec'"));
  assert.match(preflightSource, /UMD_TEST_LOADER/);
  assert.match(preflightSource, /tests\/calloria-public-umd-loader-v82018\.test\.mjs/);
});
test('Node runtime pin is compatible with the declared engine range', () => assertPinnedNodeSatisfiesEngine(nodePin, manifest.engines.node));
test('Vite, Three.js and esbuild versions remain pinned with matching install approval', () => {
  assert.equal(manifest.devDependencies.vite, '6.4.5');
  assert.equal(manifest.dependencies.three, '0.170.0');
  const esbuildVersion = manifest.devDependencies.esbuild;
  assert.match(esbuildVersion, /^\d+\.\d+\.\d+$/);
  assert.equal(manifest.allowScripts?.[`esbuild@${esbuildVersion}`], true);
});
test('npm preinstall verification script contract is exact', () => {
  const expected = {
    'verify:build-manifest': 'node tools/calloria-build-preflight.mjs --manifest',
    'verify:build-artifacts': 'node tools/calloria-build-artifact-audit.mjs',
    'verify:integration': 'node tools/calloria-v8-integration-audit.mjs',
    'verify:workforce-cloud-history': 'node --test tests/workforce-trend-cloud-sync-v801.test.mjs tests/workforce-trend-cloud-sync-v801-ui.test.mjs tests/workforce-trend-cloud-sync-v801-contract.test.mjs tests/workforce-trend-cloud-sync-v802.test.mjs tests/workforce-trend-cloud-sync-v803.test.mjs tests/workforce-trend-backup-v805.test.mjs',
    'verify:workforce-cloud-health': 'node --test tests/workforce-trend-cloud-health-v806.test.mjs',
    'verify:workforce-backup': 'node --test tests/workforce-trend-backup-v805.test.mjs',
    'verify:workforce-cloud-remediation': 'node --test tests/workforce-trend-cloud-remediation-v807.test.mjs',
    'verify:workforce-cloud-recovery-progress': 'node --test tests/workforce-trend-cloud-recovery-progress-v808.test.mjs',
    'verify:navigation': 'node tools/calloria-navigation-integrity-audit.mjs'
  };
  for (const [name, command] of Object.entries(expected)) assert.equal(manifest.scripts[name], command, `package.json scripts.${name} must match the preinstall contract`);
});
test('v8.9 portability audit remains attached to its exact dedicated command', () => {
  assert.equal(manifest.scripts['verify:workforce-cloud-recovery-portability'], 'node --test tests/workforce-trend-cloud-recovery-portability-v809.test.mjs tests/calloria-v89-recovery-portability-integration.test.mjs && node tools/calloria-v89-recovery-portability-audit.mjs');
});
test('v8.10, v8.11 and v8.12 handover commands match their integration contracts', () => {
  const expected = {
    'verify:workforce-cloud-handover': 'node --test tests/workforce-trend-cloud-recovery-handover-v810.test.mjs tests/calloria-v810-recovery-handover-integration.test.mjs',
    'verify:workforce-cloud-handover-verification': 'node --test tests/workforce-trend-cloud-recovery-handover-v811.test.mjs tests/calloria-v811-recovery-handover-verification-integration.test.mjs',
    'verify:workforce-cloud-handover-comparison': 'node --test tests/workforce-trend-cloud-recovery-handover-comparison-v812.test.mjs tests/calloria-v812-recovery-handover-comparison-integration.test.mjs'
  };
  for (const [name, command] of Object.entries(expected)) assert.equal(manifest.scripts[name], command, `package.json scripts.${name} must match the v8 recovery integration contract`);
});
test('cumulative recovery bundle command executes the v8.12 chain audit', () => assert.ok(String(manifest.scripts['verify:workforce-cloud-recovery-bundle'] || '').includes('node tools/calloria-v812-recovery-integration-audit.mjs')));

test('preflight enforces strict npm lifecycle and Vercel deployment configuration', () => {
  assert.match(preflightSource, /Missing \.npmrc/);
  assert.match(preflightSource, /strict-allow-scripts\s*=\s*true/);
  assert.match(preflightSource, /vercel\.json buildCommand must be/);
  assert.match(preflightSource, /vercel\.json outputDirectory must be/);
});
