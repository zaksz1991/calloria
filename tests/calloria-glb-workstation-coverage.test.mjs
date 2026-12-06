import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { calloriaGLBWorldPlugin } from '../build/calloria-glb-world-plugin.js';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
const failFast = { error(message) { throw new Error(message); } };

test('office coverage transform is part of the registered GLB world plugin', async () => {
  const pluginSource = await read('../build/calloria-glb-world-plugin.js');
  assert.match(pluginSource, /OFFICE_TARGET = '\/js\/glb-office-world-integration\.js'/);
  assert.match(pluginSource, /transformOfficeCoverage/);
});

test('current office runtime transforms with the mobile low-tier and headset-safe plan', async () => {
  const source = await read('../js/glb-office-world-integration.js');
  const result = calloriaGLBWorldPlugin().transform.call(failFast, source, '/repo/js/glb-office-world-integration.js');
  assert.ok(result?.code);
  assert.match(result.code, /safeTier === 'low' \? \[9, 10\]/);
  assert.match(result.code, /headsetStationIndexes: safeTier === 'low' \? \[10\]/);
  assert.match(result.code, /__CALLORIA_GLB_WORKSTATION_COVERAGE_V29__/);
});

test('balanced and high-tier coverage preserves station-count safety filtering', async () => {
  const source = await read('../js/glb-office-world-integration.js');
  const result = calloriaGLBWorldPlugin().transform.call(failFast, source, '/repo/js/glb-office-world-integration.js');
  assert.match(result.code, /safeTier === 'high' \? \[4, 5, 6, 7, 8, 9, 10, 11\] : \[8, 9, 10, 11\]/);
  assert.match(result.code, /deskStationIndexes = preferred\.filter\(\(index\) => index < available\)/);
});

test('office path and coverage transforms are idempotent on the current module', async () => {
  const source = await read('../js/glb-office-world-integration.js');
  const plugin = calloriaGLBWorldPlugin();
  const first = plugin.transform.call(failFast, source, '/repo/js/glb-office-world-integration.js');
  assert.ok(first?.code);
  assert.equal(plugin.transform.call(failFast, first.code, '/repo/js/glb-office-world-integration.js'), null);
});

test('unrelated application modules are untouched', () => {
  assert.equal(calloriaGLBWorldPlugin().transform.call(failFast, 'export const untouched = true;', '/repo/js/main.js'), null);
});

test('office path audit fails closed when the live asset declaration anchor changes', async () => {
  const source = await read('../js/glb-office-world-integration.js');
  const changed = source.replace('      const asset = getAsset(id);\n      let gltf;', '      const asset = lookupAsset(id);\n      let gltf;');
  assert.notEqual(changed, source);
  assert.throws(
    () => calloriaGLBWorldPlugin().transform.call(failFast, changed, '/repo/js/glb-office-world-integration.js'),
    /expected exactly one office asset declaration anchor/
  );
});
