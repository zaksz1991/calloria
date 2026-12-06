import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { calloriaCC0LobbyGreeneryPlugin } from '../build/calloria-cc0-lobby-greenery-plugin.mjs';
import {
  CC0_LOBBY_GREENERY_ASSET,
  findCC0LobbyPlanterAnchors,
  addCalloriaLobbyGreenery
} from '../js/cc0-lobby-greenery-integration.js';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('legacy Vite hook remains a deliberate no-op compatibility export', () => {
  const plugin = calloriaCC0LobbyGreeneryPlugin();
  assert.equal(plugin.name, 'calloria-cc0-lobby-greenery-v6-18-runtime');
  assert.equal(plugin.enforce, 'post');
  assert.equal(plugin.transform('export const untouched = true;', '/repo/js/production-world.js'), null);
});

test('active lobby lifecycle imports greenery and partitions instead of relying on the retired transform', async () => {
  const lifecycle = await read('../js/cc0-office-lobby-integration.js');
  assert.match(lifecycle, /import \{ addCalloriaLobbyGreenery \} from '\.\/cc0-lobby-greenery-integration\.js';/);
  assert.match(lifecycle, /import \{ integrateCalloriaGlazedDepartmentPartitions \} from '\.\/cc0-glazed-department-partitions\.js';/);
  assert.match(lifecycle, /startPartitionIntegration\(\)/);
  assert.match(lifecycle, /addCalloriaLobbyGreenery\(/);
  assert.match(lifecycle, /greeneryLease\?\.dispose\?\.\(\)/);
});

test('greenery asset provenance and geometry envelope are explicit', () => {
  assert.equal(CC0_LOBBY_GREENERY_ASSET.url, 'https://cdn.3dassets.dev/assets/38580/v1/model.glb');
  assert.equal(CC0_LOBBY_GREENERY_ASSET.license, 'CC0 1.0 Universal');
  assert.equal(CC0_LOBBY_GREENERY_ASSET.expected.triangles, 612);
  assert.equal(CC0_LOBBY_GREENERY_ASSET.expected.materials, 4);
  assert.equal(CC0_LOBBY_GREENERY_ASSET.expected.fileBytes, 27400);
});

test('planter discovery does not invent placements when no authored planters exist', () => {
  const scene = { updateMatrixWorld() {}, traverse() {} };
  assert.deepEqual(findCC0LobbyPlanterAnchors(scene), []);
});

test('missing authored planter anchors retain the original lobby and skip network loading', async () => {
  const scene = { updateMatrixWorld() {}, traverse() {} };
  const lease = await addCalloriaLobbyGreenery({ scene });
  assert.equal(lease.status.loaded, false);
  assert.match(lease.status.reason, /no named lobby planter anchors/);
  assert.equal(typeof lease.dispose, 'function');
  lease.dispose();
});
