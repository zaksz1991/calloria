import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  calloriaMobileResponsiveRepairPlugin,
  FIRST_PERSON_AVATAR_MODULE,
  MOBILE_REPAIR_MARKERS,
  __calloriaV8133Test as api
} from '../build/calloria-mobile-responsive-repair-v6-10.mjs';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');

test('mobile avatar adapter deliberately stays first-person and delegates desktop to the GLB avatar', () => {
  const plugin = calloriaMobileResponsiveRepairPlugin();
  const result = plugin.transform('export async function createCalloriaPlayerAvatar(){ return { active: true }; }', '/repo/js/world-player-avatar.js');
  assert.ok(result?.code.includes(MOBILE_REPAIR_MARKERS.avatar));
  assert.equal(result.code, FIRST_PERSON_AVATAR_MODULE);
  assert.match(result.code, /firstPersonOnly:\s*true/);
  assert.match(result.code, /active:\s*false/);
  assert.match(result.code, /await import\('\.\/world-player-avatar-desktop\.js'\)/);
});

test('legacy camera branch gets coarse-pointer and narrow-screen first-person handling', () => {
  const input = `function loop(){\n    if (immersive && playerAvatarLayer?.active) {\n      const followDistance = 4.8;\n      camera.position.set(player.x + followDistance, 2.35, player.z);\n    }\n  }\n  function setImmersive(){\n    playerAvatarLayer?.setVisible?.(immersive);\n  }`;
  const result = api.transformWorld({}, input);
  assert.ok(result?.code.includes(MOBILE_REPAIR_MARKERS.world));
  assert.match(result.code, /touchDevice \|\| window\.matchMedia\?\.\('\(pointer: coarse\)'\)\.matches \|\| window\.innerWidth <= 760/);
  assert.match(result.code, /camera\.position\.set\(player\.x, 1\.68, player\.z\)/);
  assert.match(result.code, /camera\.rotation\.set\(player\.pitch, player\.yaw, 0\)/);
  assert.match(result.code, /setVisible\?\.\(immersive && !\(touchDevice \|\| window\.matchMedia/);
  assert.match(result.code, /else if \(immersive && playerAvatarLayer\?\.active\)/);
});

test('native first-person world is accepted without adding a redundant camera transform', () => {
  const native = `function updatePlayer(){\n camera.position.set(player.x, 1.68, player.z);\n camera.rotation.set(player.pitch, player.yaw, 0);\n playerAvatarLayer?.update?.({});\n}`;
  const warnings = [];
  assert.equal(api.transformWorld({ warn: (message) => warnings.push(message) }, native), null);
  assert.equal(warnings.length, 0);
});

test('unrecognised camera source is warned about but left unchanged', () => {
  const warnings = [];
  const source = 'const playerAvatarLayer = null; function updatePlayer(){ camera.position.set(0,0,0); }';
  assert.equal(api.transformWorld({ warn: (message) => warnings.push(message) }, source), null);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /no recognised legacy or native first-person camera contract/);
});

test('legacy camera transform is idempotent', () => {
  const source = 'if (immersive && playerAvatarLayer?.active) { camera.position.set(0, 2.35, 4); }';
  const first = api.transformWorld({}, source);
  assert.ok(first?.code);
  assert.equal(api.transformWorld({}, first.code), null);
});

test('mobile HTML helper injects its stylesheet and UI guard only on the game root', () => {
  const html = '<html><head></head><body><div id="worldCanvas"></div><section id="viewRoot"></section></body></html>';
  const first = api.injectHtml(html);
  assert.match(first, /calloria-mobile-responsive-v6-10\.css/);
  assert.match(first, /calloria-mobile-ui-guard-v6-10\.js/);
  assert.equal((first.match(/data-calloria-mobile-v611/g) || []).length, 2);
  assert.equal(api.injectHtml(first), first);
  const unrelated = '<html><head></head><body><main id="dashboard"></main></body></html>';
  assert.equal(api.injectHtml(unrelated), unrelated);
});

test('assessment mobile dock preserves delegated actions and dynamically reserves visible viewport space', () => {
  const runtime = read('../public/js/calloria-mobile-ui-guard-v6-10.js');
  assert.match(runtime, /assessment-next/);
  assert.match(runtime, /practical-next/);
  assert.match(runtime, /visualViewport/);
  assert.match(runtime, /scheduleDockClearanceMeasure/);
  assert.match(runtime, /calloria-v611-assessment-dock-clearance/);
  assert.match(runtime, /MutationObserver/);
  assert.doesNotMatch(runtime, /stopImmediatePropagation|preventDefault\(\)/);
});
