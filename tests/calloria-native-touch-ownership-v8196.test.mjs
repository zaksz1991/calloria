import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  isPointerSlotAvailable,
  isPointerOwner,
  releasePointerOwner
} from '../js/calloria-pointer-ownership-core-v8196.mjs';

const source = await readFile(new URL('../js/production-world.js', import.meta.url), 'utf8');

test('an empty control slot can be acquired', () => {
  assert.equal(isPointerSlotAvailable(null), true);
  assert.equal(isPointerSlotAvailable(0), false);
  assert.equal(isPointerSlotAvailable(14), false);
});

test('only the exact pointer ID owns a control', () => {
  assert.equal(isPointerOwner(null, 0), false);
  assert.equal(isPointerOwner(0, 0), true);
  assert.equal(isPointerOwner(0, 1), false);
  assert.equal(isPointerOwner(14, 2), false);
});

test('a second pointer cannot release the first pointer owner', () => {
  assert.equal(releasePointerOwner(7, 8), 7);
  assert.equal(releasePointerOwner(7, 7), null);
});

test('forced reset releases an owner during lifecycle interruption', () => {
  assert.equal(releasePointerOwner(7, 99, true), null);
  assert.equal(releasePointerOwner(null, 99, true), null);
});


test('camera, movement and sprint owners can coexist independently', () => {
  let cameraOwner = null;
  let movementOwner = null;
  let sprintOwner = null;
  if (isPointerSlotAvailable(cameraOwner)) cameraOwner = 3;
  if (isPointerSlotAvailable(movementOwner)) movementOwner = 4;
  if (isPointerSlotAvailable(sprintOwner)) sprintOwner = 5;
  assert.equal(isPointerOwner(cameraOwner, 3), true);
  assert.equal(isPointerOwner(movementOwner, 4), true);
  assert.equal(isPointerOwner(sprintOwner, 5), true);
  assert.equal(releasePointerOwner(movementOwner, 3), 4);
  assert.equal(releasePointerOwner(sprintOwner, 4), 5);
});

test('runtime uses the separately testable pointer ownership module', () => {
  assert.match(source, /from ['"]\.\/calloria-pointer-ownership-core-v8196\.mjs['"]/);
});

test('camera look uses its own single-pointer owner', () => {
  assert.match(source, /let dragPointerId = null;/);
  assert.match(source, /if \(!isPointerSlotAvailable\(dragPointerId\)\) return;/);
  assert.match(source, /!isPointerOwner\(dragPointerId, event\.pointerId\)/);
  assert.match(source, /function endDrag\(event\)/);
});

test('joystick and sprint use separate pointer owners', () => {
  assert.match(source, /const touchMove = \{ x: 0, y: 0, pointerId: null, sprinting: false \};/);
  assert.match(source, /let sprintPointerId = null;/);
  assert.match(source, /resetJoystick\(event\.pointerId\)/);
  assert.match(source, /resetSprint\(event\.pointerId\)/);
  assert.match(source, /isPointerOwner\(touchMove\.pointerId, event\.pointerId\)/);
  assert.match(source, /isPointerSlotAvailable\(sprintPointerId\)/);
});

test('unrelated pointer end events cannot stop an owned joystick or sprint', () => {
  assert.match(source, /if \(!force && !isPointerOwner\(touchMove\.pointerId, eventPointerId\)\) return;/);
  assert.match(source, /if \(!force && !isPointerOwner\(sprintPointerId, eventPointerId\)\) return;/);
});

test('blur, hidden page, pagehide, immersive changes and context loss reset controls', () => {
  assert.match(source, /listen\(window, 'blur', \(\) => \{ keys\.clear\(\); forceResetPointerState\(\); \}\);/);
  assert.match(source, /if \(document\.hidden\) \{ stopLoop\(\); keys\.clear\(\); forceResetPointerState\(\); \}/);
  assert.match(source, /listen\(window, 'pagehide', \(\) => \{ stopLoop\(\); forceResetPointerState\(\); \}\);/);
  assert.match(source, /event\.preventDefault\(\); contextLost = true; stopLoop\(\); keys\.clear\(\); forceResetPointerState\(\);/);
  assert.match(source, /function setImmersive\(value\) \{\s*if \(disposed\) return;\s*forceResetPointerState\(\);/);
});

test('forced release clears captures only after clearing ownership', () => {
  assert.match(source, /dragPointerId = releasePointerOwner\(dragPointerId, owner, true\);\s*dragging = false;/);
  assert.match(source, /touchMove\.pointerId = releasePointerOwner\(touchMove\.pointerId, eventPointerId, force\);/);
  assert.match(source, /sprintPointerId = releasePointerOwner\(sprintPointerId, eventPointerId, force\);/);
});
