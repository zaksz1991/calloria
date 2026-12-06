import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { calloriaGlazedDepartmentPartitionsPlugin } from '../build/calloria-glazed-department-partitions-plugin.mjs';
import {
  CC0_GLAZED_PARTITION_ASSET,
  __departmentPartitionTest
} from '../js/cc0-glazed-department-partitions.js';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('legacy Vite hook remains a deliberate no-op compatibility export', () => {
  const plugin = calloriaGlazedDepartmentPartitionsPlugin();
  assert.equal(plugin.name, 'calloria-glazed-department-partitions-v6-19-runtime');
  assert.equal(plugin.enforce, 'post');
  assert.equal(plugin.transform('export const untouched = true;', '/repo/js/production-world.js'), null);
});

test('office lifecycle imports the active runtime integration', async () => {
  const lifecycle = await read('../js/cc0-office-lobby-integration.js');
  assert.match(lifecycle, /integrateCalloriaGlazedDepartmentPartitions\(scene/);
  assert.match(lifecycle, /partitionLease\?\.dispose\?\.\(\)/);
  assert.match(lifecycle, /partitionStatus/);
});

test('partition asset provenance and published model measurements are explicit', () => {
  assert.equal(CC0_GLAZED_PARTITION_ASSET.url, 'https://cdn.3dassets.dev/assets/17051/v1/model.glb');
  assert.equal(CC0_GLAZED_PARTITION_ASSET.license, 'CC0 1.0 Universal');
  assert.equal(CC0_GLAZED_PARTITION_ASSET.expected.triangles, 564);
  assert.equal(CC0_GLAZED_PARTITION_ASSET.expected.materials, 4);
  assert.deepEqual(CC0_GLAZED_PARTITION_ASSET.expected.sizeMeters, [1.2, 2.6, 0.08]);
});

test('low tier selects only QA panes and stays within the low-tier panel budget', () => {
  const specs = __departmentPartitionTest.selectedPanelSpecs('low');
  const count = specs.reduce((sum, spec) => sum + spec.positions.length, 0);
  assert.deepEqual(specs.map((spec) => spec.name), ['qa-glass-front']);
  assert.equal(count, 6);
  assert.equal(count, __departmentPartitionTest.LIMITS.maxPartitionsLow);
});

test('standard tier selects the measured QA and supervisor anchors within its cap', () => {
  const specs = __departmentPartitionTest.selectedPanelSpecs('balanced');
  const count = specs.reduce((sum, spec) => sum + spec.positions.length, 0);
  assert.deepEqual(specs.map((spec) => spec.name), ['qa-glass-front', 'supervisor-left-glass', 'supervisor-right-glass']);
  assert.equal(count, 16);
  assert.equal(count, __departmentPartitionTest.LIMITS.maxPartitionsStandard);
});

test('anchor wait exits immediately when the world lifecycle is no longer active', async () => {
  const result = await __departmentPartitionTest.waitForCC0GlazedPartitionAnchors({}, [{ name: 'qa-glass-front' }], { isActive: () => false });
  assert.equal(result.cancelled, true);
  assert.deepEqual(result.missing, ['qa-glass-front']);
});
