import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { getWayfindingCue, normalizeWayfindingAngle } from '../js/calloria-wayfinding-core-v8198.mjs';

const station = (id, x, z, extras = {}) => ({ id, x, z, label: `Agent Station ${id}`, department: 'Customer Operations', ...extras });
const player = (x = 0, z = 0, yaw = 0) => ({ x, z, yaw });
const close = (actual, expected, epsilon = 1e-9) => assert.ok(Math.abs(actual - expected) <= epsilon, `${actual} != ${expected}`);
const source = await readFile(new URL('../js/production-world.js', import.meta.url), 'utf8');

test('empty or invalid station collections return no cue', () => {
  assert.equal(getWayfindingCue(player(), []), null);
  assert.equal(getWayfindingCue(player(), null), null);
  assert.equal(getWayfindingCue(null, [station(1, 0, 0)]), null);
  assert.equal(getWayfindingCue(player(NaN, 0), [station(1, 0, 0)]), null);
});

test('nearest target uses the safe positive-Z workstation approach point', () => {
  const cue = getWayfindingCue(player(0, 0), [station(1, 3, -4)]);
  assert.equal(cue.stationId, 1);
  assert.equal(cue.stationLabel, 'Agent Station 1');
  assert.equal(cue.x, 3);
  close(cue.z, -1.95);
});

test('nearest station is selected by distance to its approach point', () => {
  const cue = getWayfindingCue(player(0, 0), [station(1, 8, -2), station(2, 0, -3), station(3, 1, 5)]);
  assert.equal(cue.stationId, 2);
});

test('equal-distance station ties preserve input order', () => {
  const cue = getWayfindingCue(player(0, 0), [station('first', -1, -2.05), station('second', 1, -2.05)]);
  assert.equal(cue.stationId, 'first');
});

test('straight-ahead target has zero relative bearing', () => {
  const cue = getWayfindingCue(player(0, 0, 0), [station(1, 0, -5)]);
  close(cue.bearingRadians, 0);
  close(cue.bearingDegrees, 0);
});

test('target to the right produces a positive 90-degree bearing', () => {
  const cue = getWayfindingCue(player(0, 0, 0), [station(1, 4, -2.05)]);
  close(cue.bearingRadians, Math.PI / 2);
  close(cue.bearingDegrees, 90);
});

test('target to the left produces a negative 90-degree bearing', () => {
  const cue = getWayfindingCue(player(0, 0, 0), [station(1, -4, -2.05)]);
  close(cue.bearingRadians, -Math.PI / 2);
  close(cue.bearingDegrees, -90);
});

test('relative bearing accounts for the runtime yaw convention', () => {
  const facingRight = getWayfindingCue(player(0, 0, -Math.PI / 2), [station(1, 4, -2.05)]);
  const facingLeft = getWayfindingCue(player(0, 0, Math.PI / 2), [station(2, -4, -2.05)]);
  close(facingRight.bearingRadians, 0);
  close(facingLeft.bearingRadians, 0);
});

test('bearing wraps correctly when the target is behind the player', () => {
  const cue = getWayfindingCue(player(0, 0, 0), [station(1, 0, 4)]);
  close(Math.abs(cue.bearingRadians), Math.PI);
});

test('distance is measured to the approach point and rounded to one decimal', () => {
  const cue = getWayfindingCue(player(0, 0), [station(1, 0, 1.95)]);
  close(cue.distance, 4);
  assert.equal(cue.distanceDisplay, 4);
});

test('interaction range includes the exact configured boundary', () => {
  const cue = getWayfindingCue(player(0, 0), [station(1, 0, 0)], 2.05);
  assert.equal(cue.distance, 2.05);
  assert.equal(cue.withinRange, true);
  assert.equal(cue.state, 'ready');
});

test('outside interaction range remains an approach cue', () => {
  const cue = getWayfindingCue(player(0, 0), [station(1, 0, 0)], 2.04);
  assert.equal(cue.withinRange, false);
  assert.equal(cue.state, 'approach');
});

test('invalid station positions are skipped without invalidating valid stations', () => {
  const cue = getWayfindingCue(player(0, 0), [station(1, NaN, 0), station(2, 0, -2)]);
  assert.equal(cue.stationId, 2);
});

test('negative or non-finite interaction radius safely falls back to the default', () => {
  const cueNegative = getWayfindingCue(player(0, 0), [station(1, 0, 0)], -1);
  const cueNaN = getWayfindingCue(player(0, 0), [station(1, 0, 0)], NaN);
  assert.equal(cueNegative.withinRange, true);
  assert.equal(cueNaN.withinRange, true);
});

test('angle normalisation stays within the signed half-turn interval', () => {
  for (const angle of [-20 * Math.PI, -7, -Math.PI, 0, Math.PI, 7, 20 * Math.PI]) {
    const normalized = normalizeWayfindingAngle(angle);
    assert.ok(normalized >= -Math.PI && normalized < Math.PI);
  }
});

test('runtime imports wayfinding helper and connects it to nearest-station state', () => {
  assert.match(source, /import\s*\{\s*getWayfindingCue\s*\}\s*from\s*['"]\.\/calloria-wayfinding-core-v8198\.mjs['"]/);
  assert.match(source, /const wayfindingCue = getWayfindingCue\(player, stations, 2\.9\)/);
  assert.match(source, /nearestStation = wayfindingCue\?\.withinRange \? wayfindingCue\.station : null/);
  assert.match(source, /callbacks\.onNearestStation\?\./);
});

test('runtime provides an accessible HUD and 3D beacon that do not intercept controls', () => {
  assert.match(source, /aria-label', 'Workstation navigation'/);
  assert.match(source, /data-wayfinding-announcement aria-live=\"polite\"/);
  assert.match(source, /pointer-events:none/);
  assert.match(source, /new THREE\.TorusGeometry\(0\.56, 0\.035, 8, 36\)/);
  assert.match(source, /wayfindingRing\.rotation\.x = -Math\.PI \/ 2/);
  assert.match(source, /wayfindingBeacon\.position\.set\(beaconTarget\.x, 0, beaconTarget\.z\)/);
  assert.match(source, /wayfindingArrow\.style\.transform = `rotate\(\$\{bearing\}deg\)`/);
});

test('wayfinding hides outside immersive mode and is disposed with the runtime', () => {
  assert.match(source, /if \(!immersive \|\| !cue\) \{\s*wayfindingHud\.hidden = true;\s*wayfindingBeacon\.visible = false;/);
  assert.match(source, /callbacks\.onNearestStation\?\.\(null\); updateWayfinding\(null\)/);
  assert.match(source, /renderStatus\.remove\(\); wayfindingHud\.remove\(\)/);
});
