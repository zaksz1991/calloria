import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const nodePin = (await readFile(new URL('../.nvmrc', import.meta.url), 'utf8')).trim();
function commandContainsInOrder(command, fragments) {
  if (typeof command !== 'string') return false;
  let cursor = -1;
  for (const fragment of fragments) {
    cursor = command.indexOf(fragment, cursor + 1);
    if (cursor < 0) return false;
  }
  return true;
}

function parseVersion(value) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(value);
  assert.ok(match, `Expected a complete semantic version, received: ${value}`);
  return match.slice(1).map(Number);
}
function compareVersions(left, right) {
  for (let index = 0; index < 3; index += 1) {
    if (left[index] !== right[index]) return left[index] - right[index];
  }
  return 0;
}
function assertPinnedNodeSatisfiesEngine(pin, range) {
  const pinned = parseVersion(pin);
  const majorRange = /^(\d+)\.x$/.exec(range);
  if (majorRange) {
    assert.equal(pinned[0], Number(majorRange[1]), 'Node pin must match the declared major-version engine range');
    return;
  }
  const minimumRange = /^>=\s*(\d+)\.(\d+)\.(\d+)$/.exec(range);
  if (minimumRange) {
    const minimum = minimumRange.slice(1).map(Number);
    assert.ok(compareVersions(pinned, minimum) >= 0, 'Pinned Node version must satisfy the declared minimum engine version');
    return;
  }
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
  assert.ok(commandContainsInOrder(manifest.scripts.preinstall, [
    'node tools/calloria-build-preflight.mjs', '--install'
  ]));
  assert.ok(commandContainsInOrder(manifest.scripts.prebuild, [
    'node tools/calloria-build-preflight.mjs', '--build',
    'node tools/calloria-navigation-integrity-audit.mjs',
    'node tools/calloria-v8-integration-audit.mjs'
  ]));
  assert.ok(commandContainsInOrder(manifest.scripts.postbuild, [
    'node tools/calloria-build-artifact-audit.mjs'
  ]));
});
test('source-check script contains all required repository audits in order', () => {
  assert.ok(commandContainsInOrder(manifest.scripts.check, [
    'node tools/calloria-build-preflight.mjs', '--manifest',
    'node tools/calloria-navigation-integrity-audit.mjs',
    'node tools/calloria-v8-integration-audit.mjs'
  ]));
});
test('test command discovers both ESM and CommonJS test suites', () => {
  const parts = String(manifest.scripts.test ?? '').trim().split(/\s+/);
  assert.deepEqual(parts.slice(0, 2), ['node', '--test']);
  assert.ok(parts.includes('tests/*.test.mjs'), 'ESM test wildcard must remain enabled');
  assert.ok(parts.includes('tests/commitment-engine-v69.test.cjs'), 'CommonJS commitment tests must remain enabled');
});
test('Node runtime pin is compatible with the declared engine range', () => {
  assertPinnedNodeSatisfiesEngine(nodePin, manifest.engines.node);
});
test('Vite, Three.js and esbuild versions remain pinned with matching install approval', () => {
  assert.equal(manifest.devDependencies.vite, '6.4.5');
  assert.equal(manifest.dependencies.three, '0.170.0');
  const esbuildVersion = manifest.devDependencies.esbuild;
  assert.match(esbuildVersion, /^\d+\.\d+\.\d+$/);
  assert.equal(manifest.allowScripts?.[`esbuild@${esbuildVersion}`], true);
});
test('npm preinstall verification script contract matches the build preflight exactly', () => {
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
  for (const [name, command] of Object.entries(expected)) {
    assert.equal(manifest.scripts[name], command, `package.json scripts.${name} must match the preinstall contract`);
  }
});
