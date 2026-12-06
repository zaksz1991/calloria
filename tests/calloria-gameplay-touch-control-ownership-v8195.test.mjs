import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  canAcquireTouchControl,
  ownsTouchControl,
  releaseTouchControl
} from '../js/calloria-gameplay-touch-control-core-v8195.mjs';
import { transformGameplayTouchLook } from '../build/calloria-gameplay-touch-look-plugin-v8193.js';
import { transformGameplayPointerOwnership } from '../build/calloria-gameplay-pointer-ownership-plugin-v8194.js';
import {
  calloriaGameplayTouchControlOwnershipPlugin,
  transformGameplayTouchControlOwnership
} from '../build/calloria-gameplay-touch-control-ownership-plugin-v8195.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const original = read('tests/fixtures/production-world-v8193.js');
const afterV8193 = transformGameplayTouchLook(original);
const afterV8194 = transformGameplayPointerOwnership(afterV8193);

 test('an unused touch control can be acquired', () => {
  assert.equal(canAcquireTouchControl(null, 7), true);
  assert.equal(ownsTouchControl(7, 7), true);
});

test('the existing owner can continue using the control', () => {
  assert.equal(canAcquireTouchControl(7, 7), true);
  assert.equal(ownsTouchControl(7, 7), true);
});

test('a second finger cannot take over an active touch control', () => {
  assert.equal(canAcquireTouchControl(7, 8), false);
  assert.equal(ownsTouchControl(7, 8), false);
});

test('an unrelated pointer release cannot clear a control owner', () => {
  assert.equal(releaseTouchControl(7, 8), 7);
  assert.equal(ownsTouchControl(7, 7), true);
});

test('the owner release clears the control state', () => {
  assert.equal(releaseTouchControl(7, 7), null);
});

test('pointer identifier zero remains a valid owner', () => {
  assert.equal(canAcquireTouchControl(null, 0), true);
  assert.equal(ownsTouchControl(0, 0), true);
  assert.equal(releaseTouchControl(0, 0), null);
});

test('joystick and sprint controls can be owned by different fingers', () => {
  const joystickPointer = 13;
  const sprintPointer = 14;
  assert.notEqual(joystickPointer, sprintPointer);
  assert.equal(canAcquireTouchControl(null, joystickPointer), true);
  assert.equal(canAcquireTouchControl(null, sprintPointer), true);
});

test('each control rejects a second pointer independently', () => {
  assert.equal(canAcquireTouchControl(13, 15), false);
  assert.equal(canAcquireTouchControl(14, 16), false);
});

test('v8.19.5 transform composes after both existing gameplay transforms', () => {
  const transformed = transformGameplayTouchControlOwnership(afterV8194);
  assert.match(transformed, /CALLORIA v8\.19\.3 touch look sensitivity/);
  assert.match(transformed, /CALLORIA v8\.19\.4 multi-touch look ownership/);
  assert.match(transformed, /CALLORIA v8\.19\.5 touch-control pointer ownership/);
  assert.match(transformed, /getTouchLookGain/);
  assert.match(transformed, /lookPointerId/);
});

test('the transform adds independent joystick and sprint pointer owners', () => {
  const transformed = transformGameplayTouchControlOwnership(afterV8194);
  assert.equal((transformed.match(/let sprintPointerId = null;/g) || []).length, 1);
  assert.match(transformed, /canAcquireTouchControl\(touchMove\.pointerId, event\.pointerId\)/);
  assert.match(transformed, /canAcquireTouchControl\(sprintPointerId, event\.pointerId\)/);
  assert.match(transformed, /sprintPointerId = event\.pointerId/);
});

test('joystick release events are owner-filtered before reset', () => {
  const transformed = transformGameplayTouchControlOwnership(afterV8194);
  assert.match(transformed, /function resetJoystick\(event\)\s*\{\s*if \(event && !ownsTouchControl\(touchMove\.pointerId, event\.pointerId\)\) return;/);
  assert.match(transformed, /listen\(joystick, type, resetJoystick\)/);
  assert.match(transformed, /touchMove\.pointerId === event\.pointerId/);
});

test('sprint release events cannot cancel another finger holding RUN', () => {
  const transformed = transformGameplayTouchControlOwnership(afterV8194);
  assert.match(transformed, /function resetSprint\(event\)\s*\{\s*if \(event && sprintPointerId !== event\.pointerId\) return;/);
  assert.match(transformed, /listen\(sprintButton, type, resetSprint\)/);
});

test('pointer capture release is guarded and failure-safe', () => {
  const transformed = transformGameplayTouchControlOwnership(afterV8194);
  assert.match(transformed, /joystick\?\.hasPointerCapture\?\.\(activePointerId\)/);
  assert.match(transformed, /joystick\.releasePointerCapture\(activePointerId\)/);
  assert.match(transformed, /sprintButton\?\.hasPointerCapture\?\.\(activePointerId\)/);
  assert.match(transformed, /sprintButton\.releasePointerCapture\(activePointerId\)/);
  assert.match(transformed, /Capture may already have been released by the browser/);
});

test('all touch controls reset on blur, immersive changes, visibility loss and page hide', () => {
  const transformed = transformGameplayTouchControlOwnership(afterV8194);
  assert.match(transformed, /listen\(window, 'blur', resetTouchControls\)/);
  assert.match(transformed, /resetTouchControls\(\);\s*immersive = Boolean\(value\);/);
  assert.match(transformed, /if \(document\.hidden\) \{ resetTouchControls\(\); \}/);
  assert.match(transformed, /resetTouchControls\(\); contextLost = true/);
  assert.match(transformed, /listen\(window, 'pagehide', \(\) => \{ resetTouchControls\(\); stopLoop\(\); \}\)/);
});

test('the touch-control transform is idempotent', () => {
  const once = transformGameplayTouchControlOwnership(afterV8194);
  assert.equal(transformGameplayTouchControlOwnership(once), once);
  assert.equal((once.match(/CALLORIA v8\.19\.5 touch-control pointer ownership/g) || []).length, 1);
});

test('the transform refuses changed or ambiguous production anchors', () => {
  assert.throws(() => transformGameplayTouchControlOwnership(afterV8194.replace('touchMove.pointerId = event.pointerId;', 'touchMove.pointerId = 99;')), /refused to patch/);
  assert.throws(() => transformGameplayTouchControlOwnership(`${afterV8194}\n${afterV8194.match(/const touchMove = \{[^\n]+/)[0]}`), /refused to patch/);
});

test('the registered Vite plugin transforms only production-world.js', () => {
  const plugin = calloriaGameplayTouchControlOwnershipPlugin();
  assert.equal(plugin.name, 'calloria-gameplay-touch-control-ownership-v8195');
  assert.equal(plugin.enforce, 'post');
  assert.equal(plugin.transform(afterV8194, '/project/js/main.js'), null);
  assert.match(plugin.transform(afterV8194, '/project/js/production-world.js').code, /v8\.19\.5 touch-control pointer ownership/);
});

test('the original and transformed renderer sources pass Node syntax checks', () => {
  const transformed = transformGameplayTouchControlOwnership(afterV8194);
  const files = [
    path.join(root, 'tests/fixtures/production-world-v8193.js'),
    path.join(root, 'build/calloria-gameplay-touch-control-ownership-plugin-v8195.js')
  ];
  for (const file of files) {
    const check = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    assert.equal(check.status, 0, `${path.basename(file)}: ${check.stderr || check.stdout}`);
  }
  const temp = path.join(root, 'tests/fixtures/.production-world-v8195-transformed.mjs');
  try {
    fs.writeFileSync(temp, transformed);
    const check = spawnSync(process.execPath, ['--check', temp], { encoding: 'utf8' });
    assert.equal(check.status, 0, check.stderr || check.stdout);
  } finally {
    fs.rmSync(temp, { force: true });
  }
});

test('the required Vite registration order follows v8.19.4 ownership', () => {
  const note = read('VITE-CONFIG-REGISTRATION-v8.19.5.md');
  assert.match(note, /calloriaGameplayPointerOwnershipPlugin\(\),\s*calloriaGameplayTouchControlOwnershipPlugin\(\)/);
  assert.match(note, /after `calloriaGameplayPointerOwnershipPlugin\(\)`/);
});
