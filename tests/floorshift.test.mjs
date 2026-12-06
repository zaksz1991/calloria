import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFile(path.join(root, file), 'utf8');

test('CALLORIA shell exposes the guest-first interactive 3D workplace', async () => {
  const html = await read('index.html');
  for (const id of ['worldCanvas', 'enterFloorButton', 'immersiveHud', 'exitFloorButton', 'stationHint', 'stationPanel']) {
    assert.match(html, new RegExp(`id=["']${id}["']`), `missing ${id}`);
  }
  assert.match(html, /GUEST PLAY AVAILABLE/);
  assert.match(html, /OPTIONAL ACCOUNT/);
  assert.match(html, /CALLORIA · RELEASE v8\.19\.5/);
  assert.match(html, /<script type="module" src="\/js\/main\.js"><\/script>/);
});

test('current production world uses collision-aware movement, wayfinding and adaptive rendering', async () => {
  const source = await read('js/production-world.js');
  for (const contract of [
    'export async function initProductionWorld',
    "import { movePlayerWithCollision } from './calloria-player-collision-core-v8197.mjs'",
    "import { getWayfindingCue } from './calloria-wayfinding-core-v8198.mjs'",
    "import { findCollisionAwareRoute, getRouteGuidance } from './calloria-route-planning-core-v8199.mjs'",
    'const lowTier =', 'new THREE.WebGLRenderer', 'function updatePlayer(delta)',
    'touchMove.sprinting', 'movePlayerWithCollision(', 'getWayfindingCue(',
    "addSign('CALLORIA'", "addInstances('agent-desk-surfaces'"
  ]) assert.ok(source.includes(contract), `missing current 3D-world contract: ${contract}`);
  assert.doesNotMatch(source, /function buildWorkstation/);
});

test('the current 3D floor defines twelve addressable workstations and touch interaction', async () => {
  const source = await read('js/production-world.js');
  const html = await read('index.html');
  assert.match(source, /const xPositions = \[-8\.5, -2\.8, 2\.9, 8\.6\]/);
  assert.match(source, /const zPositions = \[-6\.4, -0\.4, 5\.6\]/);
  assert.match(source, /stations\.push\(\{ id, x, z, row, col, label:/);
  assert.match(source, /touchInteractButton/);
  assert.match(html, /id="touchJoystick"/);
  assert.match(html, /id="touchSprintButton"/);
  assert.match(html, /id="touchInteractButton"/);
});

test('recruitment remains the entry gate and operations are wired', async () => {
  const source = await read('js/main.js');
  assert.match(source, /function open3dStationPanel/);
  assert.match(source, /if\(!state\.hired\)/);
  for (const action of ['inbound', 'outbound', 'crm', 'knowledge']) {
    assert.match(source, new RegExp(`data-station-action="${action}"`));
  }
  assert.match(source, /function renderView/);
  assert.match(source, /function saveState/);
});

test('release documentation records the active limitations and acceptance boundaries', async () => {
  const [readme, roadmap, assets] = await Promise.all([
    read('README.md'), read('PRODUCT-ROADMAP.md'), read('ASSET-SOURCES.md')
  ]);
  assert.match(readme, /not a finished commercial product/i);
  assert.match(readme, /physical-device QA/i);
  assert.match(roadmap, /Priority 1 — Release reliability/);
  assert.match(roadmap, /commercial release/i);
  assert.match(assets, /CC0/);
  assert.match(assets, /first-party/);
});
