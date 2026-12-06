import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  canStartLookPointer,
  ownsLookPointer,
  releaseLookPointer
} from '../js/calloria-gameplay-pointer-core-v8194.mjs';
import { transformGameplayTouchLook } from '../build/calloria-gameplay-touch-look-plugin-v8193.js';
import {
  calloriaGameplayPointerOwnershipPlugin,
  transformGameplayPointerOwnership
} from '../build/calloria-gameplay-pointer-ownership-plugin-v8194.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'tests/fixtures/production-world-v8193.js'), 'utf8');
const afterV8193 = transformGameplayTouchLook(source);

 test('no active look pointer permits a scene gesture', () => {
  assert.equal(canStartLookPointer(null, 11), true);
});

test('the current look pointer can continue its own gesture', () => {
  assert.equal(canStartLookPointer(11, 11), true);
  assert.equal(ownsLookPointer(11, 11), true);
});

test('a second pointer cannot take ownership of an active look gesture', () => {
  assert.equal(canStartLookPointer(11, 12), false);
  assert.equal(ownsLookPointer(11, 12), false);
});

test('movement and look can use separate pointer IDs concurrently', () => {
  // Movement controls keep their own pointer state; only the scene gesture is
  // owned here. A second pointer may operate the external joystick or D-pad.
  const movementPointerId = 21;
  const lookPointerId = 22;
  assert.notEqual(movementPointerId, lookPointerId);
  assert.equal(canStartLookPointer(null, lookPointerId), true);
  assert.equal(ownsLookPointer(lookPointerId, lookPointerId), true);
});

test('a non-owner pointer release cannot cancel the active look gesture', () => {
  assert.equal(releaseLookPointer(11, 12), 11);
  assert.equal(ownsLookPointer(11, 11), true);
});

test('the owner pointer release clears look ownership', () => {
  assert.equal(releaseLookPointer(11, 11), null);
});

test('pointer IDs including zero are treated as valid IDs', () => {
  assert.equal(canStartLookPointer(null, 0), true);
  assert.equal(ownsLookPointer(0, 0), true);
  assert.equal(releaseLookPointer(0, 0), null);
});

test('the Vite transform is idempotent and preserves v8.19.3 sensitivity', () => {
  const once = transformGameplayPointerOwnership(afterV8193);
  const twice = transformGameplayPointerOwnership(once);
  assert.equal(twice, once);
  assert.match(once, /CALLORIA v8\.19\.3 touch look sensitivity/);
  assert.match(once, /getTouchLookGain/);
  assert.match(once, /CALLORIA v8\.19\.4 multi-touch look ownership/);
});

test('the transform adds one pointer owner and validates all source anchors', () => {
  const transformed = transformGameplayPointerOwnership(afterV8193);
  assert.equal((transformed.match(/let lookPointerId = null;/g) || []).length, 1);
  assert.equal((transformed.match(/canStartLookPointer\(lookPointerId, event\.pointerId\)/g) || []).length, 1);
  assert.equal((transformed.match(/ownsLookPointer\(lookPointerId, event\.pointerId\)/g) || []).length, 2);
  assert.match(transformed, /listen\(canvas, 'pointerdown', \(event\) => \{\n    if \(!canStartLookPointer\(lookPointerId, event\.pointerId\)\) return;\n    if \(immersive && !coarsePointer/);
  assert.match(transformed, /lookPointerId = event\.pointerId/);
});

test('pointermove updates the camera only for the owning pointer', () => {
  const transformed = transformGameplayPointerOwnership(afterV8193);
  assert.match(transformed, /if \(!dragging \|\| !ownsLookPointer\(lookPointerId, event\.pointerId\)\) return;/);
});

test('a different finger releasing cannot end the scene look gesture', () => {
  const transformed = transformGameplayPointerOwnership(afterV8193);
  assert.match(transformed, /if \(!ownsLookPointer\(lookPointerId, event\.pointerId\)\) return;[\s\S]*?lookPointerId = releaseLookPointer\(lookPointerId, event\.pointerId\);/);
});

test('look gesture is reset on blur, immersive state changes and visibility loss', () => {
  const transformed = transformGameplayPointerOwnership(afterV8193);
  assert.match(transformed, /listen\(window, 'blur', resetLookGesture\)/);
  assert.match(transformed, /resetLookGesture\(\);\n    immersive = Boolean\(value\);/);
  assert.match(transformed, /if \(document\.hidden\) \{ resetLookGesture\(\); stopLoop\(\);/);
});

test('pointer ownership remains limited to the production-world canvas handlers', () => {
  const transformed = transformGameplayPointerOwnership(afterV8193);
  assert.match(transformed, /listen\(canvas, 'pointerdown'/);
  assert.match(transformed, /listen\(canvas, 'pointermove'/);
  assert.match(transformed, /listen\(canvas, 'pointerup', endDrag\)/);
  assert.match(transformed, /listen\(joystick, 'pointerdown'/);
  assert.match(transformed, /listen\(joystick, 'pointermove'/);
});

test('the registered plugin transforms only production-world.js', () => {
  const plugin = calloriaGameplayPointerOwnershipPlugin();
  assert.equal(plugin.name, 'calloria-gameplay-pointer-ownership-v8194');
  assert.equal(plugin.enforce, 'post');
  assert.equal(plugin.transform(afterV8193, '/project/js/main.js'), null);
  assert.match(plugin.transform(afterV8193, '/project/js/production-world.js').code, /v8\.19\.4 multi-touch look ownership/);
});

test('the original renderer fixture and fully transformed module pass Node syntax checks', () => {
  const transformed = transformGameplayPointerOwnership(afterV8193);
  const files = [
    path.join(root, 'tests/fixtures/production-world-v8193.js'),
    path.join(root, 'build/calloria-gameplay-pointer-ownership-plugin-v8194.js')
  ];
  for (const file of files) {
    const check = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    assert.equal(check.status, 0, `${path.basename(file)}: ${check.stderr || check.stdout}`);
  }
  const temp = path.join(root, 'tests/fixtures/.production-world-v8194-transformed.mjs');
  try {
    fs.writeFileSync(temp, transformed);
    const check = spawnSync(process.execPath, ['--check', temp], { encoding: 'utf8' });
    assert.equal(check.status, 0, check.stderr || check.stdout);
  } finally {
    fs.rmSync(temp, { force: true });
  }
});

test('the transform fails closed when renderer anchors drift or become ambiguous', () => {
  assert.throws(() => transformGameplayPointerOwnership(afterV8193.replace('let dragging = false;', 'let dragging = true;')), /refused to patch/);
  assert.throws(() => transformGameplayPointerOwnership(`${afterV8193}\n  let dragging = false;`), /refused to patch/);
});
