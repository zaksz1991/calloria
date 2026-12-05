import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calloriaMobileResponsiveRepairPlugin,
  __calloriaV8133Test as contract,
  FIRST_PERSON_AVATAR_MODULE
} from '../build/calloria-mobile-responsive-repair-v6-10.mjs';

function makeContext() {
  const warnings = [];
  return { warnings, warn(message) { warnings.push(String(message)); } };
}

test('current native first-person camera is accepted without a false failure warning', () => {
  const source = `
    function updatePlayer() {
      camera.position.set(player.x, 1.68, player.z);
      camera.rotation.order = 'YXZ';
      camera.rotation.set(player.pitch, player.yaw, 0);
    }
    playerAvatarLayer?.setVisible?.(Boolean(immersive && !mobile));
  `;
  const context = makeContext();
  const result = contract.transformWorld(context, source);
  assert.equal(result, null);
  assert.deepEqual(context.warnings, []);
});

test('legacy third-person branch receives a mobile first-person guard', () => {
  const source = `
    if (immersive && playerAvatarLayer?.active) {
      playerAvatarLayer.update({ x: player.x, z: player.z });
    }
    playerAvatarLayer?.setVisible?.(immersive);
  `;
  const context = makeContext();
  const result = contract.transformWorld(context, source);
  assert.ok(result);
  assert.match(result.code, /CALLORIA_V611_FIRST_PERSON_CAMERA_GUARD/);
  assert.match(result.code, /pointer: coarse/);
  assert.match(result.code, /playerAvatarLayer\?\.setVisible\?\.\(immersive && !\(/);
  assert.deepEqual(context.warnings, []);
});

test('ambiguous multiple legacy camera branches are not partially transformed', () => {
  const source = `
    if (immersive && playerAvatarLayer?.active) { first(); }
    if (immersive && playerAvatarLayer?.active) { second(); }
  `;
  const context = makeContext();
  const result = contract.transformWorld(context, source);
  assert.equal(result, null);
  assert.equal(context.warnings.length, 1);
  assert.match(context.warnings[0], /found 2 legacy player camera branches/);
});

test('unknown camera contract remains fail-open and reports one actionable warning', () => {
  const context = makeContext();
  const result = contract.transformWorld(context, 'playerAvatarLayer?.update?.({});');
  assert.equal(result, null);
  assert.equal(context.warnings.length, 1);
  assert.match(context.warnings[0], /no recognised legacy or native first-person camera contract/);
});

test('world transform is idempotent after the compatibility marker is present', () => {
  const source = `/* ${contract.MOBILE_REPAIR_MARKERS.world} */\nconst world = true;`;
  const context = makeContext();
  assert.equal(contract.transformWorld(context, source), null);
  assert.deepEqual(context.warnings, []);
});

test('mobile avatar adapter documents deliberate first-person-only behaviour', () => {
  assert.match(FIRST_PERSON_AVATAR_MODULE, /firstPersonOnly: true/);
  assert.match(FIRST_PERSON_AVATAR_MODULE, /player body is intentionally not loaded/);
  assert.match(FIRST_PERSON_AVATAR_MODULE, /import\('\.\/world-player-avatar-desktop\.js'\)/);
});

test('plugin routes the current world and avatar modules without changing unrelated paths', () => {
  const plugin = calloriaMobileResponsiveRepairPlugin();
  assert.equal(plugin.transform('export const x = 1;', '/repo/js/other.js'), null);
  const world = plugin.transform('camera.position.set(player.x, 1.68, player.z); camera.rotation.set(player.pitch, player.yaw, 0);', '/repo/js/production-world.js');
  assert.equal(world, null);
  const avatar = plugin.transform('old avatar source', '/repo/js/world-player-avatar.js');
  assert.ok(avatar);
  assert.match(avatar.code, /FIRST_PERSON/);
});

test('mobile HTML guard remains scoped and idempotent', () => {
  const html = '<html><head></head><body><main id="viewRoot"><div id="worldCanvas"></div></main></body></html>';
  const once = contract.injectHtml(html);
  const twice = contract.injectHtml(once);
  assert.equal(twice, once);
  assert.equal((once.match(/data-calloria-mobile-v611/g) || []).length, 2);
  assert.equal(contract.injectHtml('<html><body>unrelated</body></html>'), '<html><body>unrelated</body></html>');
});
