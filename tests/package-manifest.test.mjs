import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const nodePin = (await readFile(new URL('../.nvmrc', import.meta.url), 'utf8')).trim();

const expectedCheck = 'node tools/calloria-build-preflight.mjs --manifest && node tools/calloria-navigation-integrity-audit.mjs && node tools/calloria-v8-integration-audit.mjs';
const expectedTest = 'node --test tests/*.test.mjs tests/commitment-engine-v69.test.cjs';

test('manifest identifies the CALLORIA application', () => {
  assert.equal(manifest.name, 'calloria-contact-centre-simulator');
  assert.equal(manifest.version, '0.3.0');
  assert.equal(manifest.private, true);
  assert.equal(manifest.type, 'module');
});

test('production, development and preview scripts match the deployed Vite contract', () => {
  assert.equal(manifest.scripts.build, 'vite build');
  assert.equal(manifest.scripts.dev, 'vite --host 0.0.0.0');
  assert.equal(manifest.scripts.preview, 'vite preview --host 0.0.0.0');
  assert.equal(manifest.scripts.prebuild, 'node tools/calloria-build-preflight.mjs --build && node tools/calloria-navigation-integrity-audit.mjs && node tools/calloria-v8-integration-audit.mjs');
  assert.equal(manifest.scripts.postbuild, 'node tools/calloria-build-artifact-audit.mjs');
});

test('check and test scripts match the current full-repository contracts', () => {
  assert.equal(manifest.scripts.check, expectedCheck);
  assert.equal(manifest.scripts.test, expectedTest);
});

test('Node, Vite and Three.js toolchain matches the repository pins', () => {
  assert.equal(manifest.engines.node, '22.x');
  assert.match(nodePin, /^22\.\d+\.\d+$/);
  assert.equal(nodePin.split('.')[0], manifest.engines.node.split('.')[0]);
  assert.equal(manifest.devDependencies.vite, '6.4.5');
  assert.equal(manifest.dependencies.three, '0.170.0');
  assert.equal(manifest.devDependencies.esbuild, '0.25.12');
});

test('esbuild install-script approval remains pinned to the declared version', () => {
  assert.equal(manifest.allowScripts?.['esbuild@0.25.12'], true);
});
