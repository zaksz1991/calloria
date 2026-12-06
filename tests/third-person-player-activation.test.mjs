import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFile(resolve(root, path), 'utf8');
const [vite, playerPlugin, world, avatar] = await Promise.all([
  read('vite.config.js'),
  read('build/calloria-third-person-player-plugin.mjs'),
  read('js/production-world.js'),
  read('js/world-player-avatar.js')
]);

test('Vite registers the optional player plugin once after core GLB and first-shift plugins', () => {
  assert.match(vite, /import \{ calloriaThirdPersonPlayerPlugin \} from '\.\/build\/calloria-third-person-player-plugin\.mjs';/);
  assert.equal((vite.match(/calloriaThirdPersonPlayerPlugin\(\)/g) || []).length, 1);
  assert.ok(vite.indexOf('calloriaThirdPersonPlayerPlugin()') > vite.indexOf('calloriaGLBWorldPlugin()'));
  assert.ok(vite.indexOf('calloriaThirdPersonPlayerPlugin()') > vite.indexOf('calloriaFirstShiftGameplayPlugin()'));
});

test('plugin targets the production world and uses a post-transform hook', () => {
  assert.match(playerPlugin, /const TARGET = '\/js\/production-world\.js';/);
  assert.match(playerPlugin, /enforce:\s*'post'/);
  assert.match(playerPlugin, /__calloriaThirdPersonV704Test/);
});

test('current world exposes render readiness, frame update, disposal and immersive callback contracts', () => {
  assert.match(world, /callbacks\.onRenderStatus\?\./);
  assert.match(world, /updatePlayer\(delta\);/);
  assert.match(world, /callbacks\.onImmersiveChange\?\.\(immersive\)/);
  assert.match(world, /disposed = true; stopLoop\(\); visibilityObserver\?\.disconnect\(\); resizeObserver\?\.disconnect\(\);/);
});

test('avatar module loads the staff model catalogue through Meshopt-aware registry', () => {
  assert.match(avatar, /male-agent/);
  assert.match(avatar, /female-agent/);
  assert.match(avatar, /MeshoptDecoder/);
  assert.match(avatar, /GLB_ASSET_REGISTRY/);
});

test('avatar update and visibility preserve native mobile first-person mode', () => {
  assert.match(playerPlugin, /playerAvatarLayer\?\.update\?\.\(/);
  assert.match(playerPlugin, /playerAvatarLayer\?\.setVisible\?\.\(Boolean\(immersive && !mobile\)\)/);
  assert.match(playerPlugin, /PLAYER VIEW: FIRST-PERSON TOUCH/);
  assert.match(playerPlugin, /playerAvatarLayer\?\.dispose\?\.\(\)/);
});
