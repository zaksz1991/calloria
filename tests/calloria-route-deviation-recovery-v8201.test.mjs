import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { getDistanceToRemainingRoute, shouldReplanForDeviation } from '../js/calloria-route-recovery-core-v8201.mjs';

const source = await readFile(new URL('../js/production-world.js', import.meta.url), 'utf8');
const route = { points: [{ x: 0, z: 0 }, { x: 0, z: 2 }, { x: 4, z: 2 }, { x: 4, z: 5 }] };
const near = (actual, expected, epsilon = 1e-8) => assert.ok(Math.abs(actual - expected) <= epsilon, `${actual} is not within ${epsilon} of ${expected}`);

test('distance is zero for a player on a straight remaining route segment', () => {
  near(getDistanceToRemainingRoute({ x: 0, z: 1 }, route, 1), 0);
});

test('distance measures lateral separation from a route segment', () => {
  near(getDistanceToRemainingRoute({ x: -1.2, z: 1 }, route, 1), 1.2);
});

test('passed route segments do not mask deviation from the remaining route', () => {
  const deviation = getDistanceToRemainingRoute({ x: 0, z: 0.1 }, route, 2);
  near(deviation, 1.9);
});

test('remaining-route distance includes the final endpoint and handles one-point paths', () => {
  near(getDistanceToRemainingRoute({ x: 4, z: 6 }, route, 3), 1);
  near(getDistanceToRemainingRoute({ x: 3, z: 4 }, { points: [{ x: 0, z: 0 }] }), 5);
});

test('degenerate and repeated route segments do not produce NaN', () => {
  const repeated = { points: [{ x: 1, z: 1 }, { x: 1, z: 1 }, { x: 3, z: 1 }] };
  near(getDistanceToRemainingRoute({ x: 2, z: 2 }, repeated, 1), 1);
});

test('invalid route and player coordinates are rejected', () => {
  assert.equal(getDistanceToRemainingRoute(null, route), null);
  assert.equal(getDistanceToRemainingRoute({ x: NaN, z: 0 }, route), null);
  assert.equal(getDistanceToRemainingRoute({ x: 0, z: 0 }, { points: [] }), null);
  assert.equal(getDistanceToRemainingRoute({ x: 0, z: 0 }, { points: [{ x: 0, z: 0 }, { x: Infinity, z: 1 }] }), null);
});

test('waypoint indices are safely clamped to the route bounds', () => {
  near(getDistanceToRemainingRoute({ x: 1, z: 1 }, route, -10), 1);
  near(getDistanceToRemainingRoute({ x: 4, z: 6 }, route, 999), 1);
});

test('deviation recovery activates at the threshold after the cooldown', () => {
  assert.equal(shouldReplanForDeviation(0.95, 1000, 1900), true);
  assert.equal(shouldReplanForDeviation(1.4, 1000, 1899), false);
});

test('small deviations do not replan', () => {
  assert.equal(shouldReplanForDeviation(0.949, 1000, 2500), false);
});

test('custom recovery threshold and cooldown are bounded and respected', () => {
  assert.equal(shouldReplanForDeviation(0.5, 1000, 1600, { threshold: 0.5, cooldownMs: 600 }), true);
  assert.equal(shouldReplanForDeviation(0.5, 1000, 1599, { threshold: 0.5, cooldownMs: 600 }), false);
});

test('clock rollback and malformed policy inputs fail closed', () => {
  assert.equal(shouldReplanForDeviation(2, 1000, 900), false);
  assert.equal(shouldReplanForDeviation(NaN, 1000, 2000), false);
  assert.equal(shouldReplanForDeviation(2, Infinity, 2000), false);
});

test('runtime measures distance to the active uncompleted route before replanning', () => {
  assert.match(source, /getDistanceToRemainingRoute\(player, wayfindingRoute, previousGuidance\.pointIndex\)/);
  assert.match(source, /shouldReplanForDeviation\(routeDeviation, wayfindingRouteLastPlannedAt, now\)/);
});

test('runtime throttles off-route A* recovery and records the latest plan time', () => {
  assert.match(source, /wayfindingRouteLastPlannedAt = now/);
  assert.match(source, /wayfindingRouteLastPlannedAt = 0/);
  assert.match(source, /routeDrift >= 1\.6 \|\| recoverOffRoute/);
});


test('updateWayfinding keeps a single timing binding in its shared function scope', () => {
  const start = source.indexOf('function updateWayfinding(cue)');
  const end = source.indexOf("listen(canvas, 'webglcontextlost'", start);
  assert.ok(start >= 0 && end > start, 'updateWayfinding function boundaries must exist');
  const functionSource = source.slice(start, end);
  assert.equal((functionSource.match(/const now = performance\.now\(\);/g) || []).length, 1);
});
