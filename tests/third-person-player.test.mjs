import test from 'node:test';
import assert from 'node:assert/strict';
import { __calloriaThirdPersonV704Test as api, calloriaThirdPersonPlayerPlugin } from '../build/calloria-third-person-player-plugin.mjs';

function fixture({ disposal = 'current', immersive = 'callback' } = {}) {
  const dispose = disposal === 'v684' ? api.V684_DISPOSE : api.CURRENT_DISPOSE;
  const state = immersive === 'event' ? api.IMMERSIVE_EVENT : api.IMMERSIVE_CALLBACK;
  return `export async function initProductionWorld(THREE, host, callbacks = {}) {
    let disposed = false;
    let mobile = false;
    let immersive = false;
    let playerAvatarLayer = null;
    const touchMove = { x: 0, y: 0, sprinting: false };
    const keys = new Set();
    const player = { x: 0, z: 0, yaw: 0, pitch: 0 };
    const camera = { position: { set() {} }, rotation: { order: 'YXZ', set() {} } };
    function updatePlayer(delta) {}
    function renderStill() {}
${api.RENDER_READY}
${api.UPDATE}
${dispose}
${state}
  }`;
}
function transform(source = fixture()) {
  return api.transformWorld({ warn() {} }, source);
}

test('adds the optional avatar module after the initial render-ready callback', () => {
  const result = transform();
  assert.ok(result?.code.includes(api.MARKER));
  assert.ok(result.code.includes(api.IMPORT));
  assert.ok(result.code.includes('const calloriaStartPlayerAvatar = () => {'));
  assert.ok(result.code.includes('requestIdleCallback(calloriaStartPlayerAvatar, { timeout: 1400 })'));
});

test('updates the avatar through the existing player frame loop and preserves desktop follow distance', () => {
  const result = transform();
  assert.match(result.code, /playerAvatarLayer\?\.update\?\.\(/);
  assert.match(result.code, /const followDistance = 4\.8/);
  assert.match(result.code, /if \(immersive && !mobile && playerAvatarLayer\?\.active\)/);
  assert.doesNotMatch(result.code, /requestAnimationFrame/);
});

test('touch devices retain first-person play and skip the full-size player avatar', () => {
  const result = transform();
  assert.match(result.code, /if \(mobile\)/);
  assert.match(result.code, /PLAYER VIEW: FIRST-PERSON TOUCH/);
  assert.match(result.code, /if \(disposed \|\| mobile\) return/);
});

test('avatar visibility follows desktop immersive state and stays hidden on mobile', () => {
  const result = transform();
  assert.match(result.code, /playerAvatarLayer\?\.setVisible\?\.\(Boolean\(immersive && !mobile\)\)/);
});

test('world disposal cancels deferred loading, releases avatar and removes event listeners', () => {
  const result = transform();
  assert.match(result.code, /calloriaCancelPlayerAvatarStart\(\)/);
  assert.match(result.code, /playerAvatarLayer\?\.dispose\?\.\(\)/);
  assert.match(result.code, /removeEventListener\('calloria:game-operation-selected'/);
  assert.match(result.code, /removeEventListener\('calloria:world-immersive'/);
});

test('older v6.84 disposal and immersive-event anchors remain supported', () => {
  const result = transform(fixture({ disposal: 'v684', immersive: 'event' }));
  assert.ok(result?.code.includes(api.MARKER));
  assert.match(result.code, /worldMissionLayer\?\.dispose\?\.\(\);[\s\S]*calloriaCancelPlayerAvatarStart/);
  assert.match(result.code, /calloria:world-immersive/);
});

test('source drift fails open with a warning and does not break Vite', () => {
  const warnings = [];
  const source = fixture().replace(api.RENDER_READY, '  callbacks.onDifferentStatus?.();');
  const result = api.transformWorld({ warn: (message) => warnings.push(String(message)) }, source);
  assert.equal(result, null);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /skipped safely/);
  assert.match(warnings[0], /first-person controls are preserved/);
});

test('plugin ignores unrelated modules and is idempotent', () => {
  const plugin = calloriaThirdPersonPlayerPlugin();
  assert.equal(plugin.enforce, 'post');
  assert.equal(plugin.transform.call({}, fixture(), '/repo/js/main.js'), null);
  const first = transform();
  assert.equal(api.transformWorld({}, first.code), null);
});
