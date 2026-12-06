import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { __calloriaV8133Test as api } from '../build/calloria-mobile-responsive-repair-v6-10.mjs';
const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const desktopAvatar = read('../js/world-player-avatar-desktop.js');
const css = read('../public/calloria-mobile-responsive-v6-10.css');
const ui = read('../public/js/calloria-mobile-ui-guard-v6-10.js');

test('mobile adapter retains first-person-only behavior and lazy-loads the desktop avatar', () => {
  assert.match(api.FIRST_PERSON_AVATAR_MODULE, /firstPersonOnly:\s*true/);
  assert.match(api.FIRST_PERSON_AVATAR_MODULE, /active:\s*false/);
  assert.match(api.FIRST_PERSON_AVATAR_MODULE, /await import\('\.\/world-player-avatar-desktop\.js'\)/);
  assert.match(api.FIRST_PERSON_AVATAR_MODULE, /return desktopAvatar\.createCalloriaPlayerAvatar\(options\)/);
});

test('desktop avatar retains work and talk activity support', () => {
  assert.match(desktopAvatar, /work: \/sit\|sitting\|seated\|typing/);
  assert.match(desktopAvatar, /talk: \/talk\|talking\|speak/);
  assert.match(desktopAvatar, /hasWork: Boolean\(workClip\)/);
  assert.match(desktopAvatar, /hasTalk: Boolean\(talkClip\)/);
  assert.match(desktopAvatar, /setDRACOLoader/);
});

test('mobile world guard keeps coarse-pointer users at eye-level first person', () => {
  const source = `if (immersive && playerAvatarLayer?.active) {\n camera.position.set(player.x + Math.sin(player.yaw) * followDistance, followHeight, player.z);\n camera.rotation.order = 'YXZ';\n}\nplayerAvatarLayer?.setVisible?.(immersive);`;
  const result = api.transformWorld({ warn() {} }, source);
  assert.ok(result);
  assert.match(result.code, /camera\.position\.set\(player\.x, 1\.68, player\.z\)/);
  assert.match(result.code, /camera\.rotation\.set\(player\.pitch, player\.yaw, 0\)/);
  assert.match(result.code, /else if \(immersive && playerAvatarLayer\?\.active\)/);
  assert.match(result.code, /setVisible\?\.\(immersive && !\(touchDevice \|\| window\.matchMedia/);
});

test('native first-person camera is accepted without a duplicate injected branch', () => {
  const source = 'camera.position.set(player.x, 1.68, player.z); camera.rotation.set(player.pitch, player.yaw, 0); playerAvatarLayer?.update?.({});';
  const warnings = [];
  assert.equal(api.transformWorld({ warn: (message) => warnings.push(message) }, source), null);
  assert.deepEqual(warnings, []);
});

test('responsive styles and delegated assessment actions remain present', () => {
  assert.match(css, /pointer: coarse|touch-action/);
  assert.match(ui, /assessment-next/);
  assert.match(ui, /practical-next/);
  assert.match(ui, /MutationObserver/);
});
