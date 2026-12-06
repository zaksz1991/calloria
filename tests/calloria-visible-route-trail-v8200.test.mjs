import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildRouteRibbonGeometry } from '../js/calloria-route-trail-core-v8200.mjs';

const source = await readFile(new URL('../js/production-world.js', import.meta.url), 'utf8');

function assertFiniteGeometry(result) {
  assert.ok([...result.positions].every(Number.isFinite), 'all position values must be finite');
  assert.ok([...result.indices].every((index) => Number.isInteger(index) && index >= 0 && index < result.pointCount * 2));
}

test('straight route creates a correctly sized flat ribbon', () => {
  const result = buildRouteRibbonGeometry([{ x: 0, z: 0 }, { x: 4, z: 0 }]);
  assert.equal(result.pointCount, 2);
  assert.equal(result.segmentCount, 1);
  assert.equal(result.positions.length, 12);
  assert.equal(result.indices.length, 6);
  assert.equal(result.width, 0.16);
  assertFiniteGeometry(result);
  const xs = [result.positions[0], result.positions[3], result.positions[6], result.positions[9]];
  assert.ok(xs.every((x) => Math.abs(x) < 1e-6 || Math.abs(x - 4) < 1e-6));
});

test('L-shaped route creates two joined ribbon segments without non-finite joins', () => {
  const result = buildRouteRibbonGeometry([{ x: 0, z: 0 }, { x: 2, z: 0 }, { x: 2, z: 2 }]);
  assert.equal(result.pointCount, 3);
  assert.equal(result.segmentCount, 2);
  assert.equal(result.positions.length, 18);
  assert.equal(result.indices.length, 12);
  assertFiniteGeometry(result);
  const corner = result.positions.slice(6, 12);
  assert.ok([...corner].some((value) => Math.abs(value - 2) > 1e-4), 'corner vertices should be offset from the centreline');
});

test('consecutive duplicate points are removed before triangulation', () => {
  const result = buildRouteRibbonGeometry([{ x: 0, z: 0 }, { x: 0, z: 0 }, { x: 1, z: 0 }, { x: 1, z: 0 }]);
  assert.equal(result.pointCount, 2);
  assert.equal(result.segmentCount, 1);
  assert.equal(result.indices.length, 6);
});

test('invalid points are skipped and malformed collections fail safely', () => {
  const result = buildRouteRibbonGeometry([{ x: 0, z: 0 }, null, { x: Infinity, z: 1 }, { x: 2, z: 0 }]);
  assert.equal(result.pointCount, 2);
  assert.equal(result.segmentCount, 1);
  assertFiniteGeometry(result);
  const invalid = buildRouteRibbonGeometry(null);
  assert.equal(invalid.pointCount, 0);
  assert.equal(invalid.segmentCount, 0);
  assert.equal(invalid.positions.length, 0);
});

test('one point or a fully duplicate route creates no visible segment', () => {
  assert.equal(buildRouteRibbonGeometry([{ x: 1, z: 1 }]).segmentCount, 0);
  assert.equal(buildRouteRibbonGeometry([{ x: 1, z: 1 }, { x: 1, z: 1 }]).segmentCount, 0);
});

test('ribbon dimensions are bounded and elevation remains above the floor', () => {
  const result = buildRouteRibbonGeometry([{ x: 0, z: 0 }, { x: 0, z: 1 }], { width: 9, elevation: -4 });
  assert.equal(result.width, 0.5);
  assert.equal(result.elevation, 0.015);
  for (let i = 1; i < result.positions.length; i += 3) assert.ok(Math.abs(result.positions[i] - 0.015) < 1e-7);
});

test('sharp reversals keep joins finite and cap miter growth', () => {
  const result = buildRouteRibbonGeometry([
    { x: 0, z: 0 }, { x: 1, z: 0 }, { x: 0.001, z: 0.001 }, { x: 1, z: 0.002 }
  ], { width: 0.2 });
  assertFiniteGeometry(result);
  const magnitude = Math.max(...result.positions.map((value) => Math.abs(value)));
  assert.ok(magnitude < 2, `miter growth exceeded safe cap: ${magnitude}`);
});

test('production runtime imports the route ribbon geometry core', () => {
  assert.match(source, /import\s*\{\s*buildRouteRibbonGeometry\s*\}\s*from\s*['"]\.\/calloria-route-trail-core-v8200\.mjs['"]/);
});

test('runtime builds a transparent, non-interactive floor ribbon from the remaining A* route', () => {
  assert.match(source, /new THREE\.MeshBasicMaterial\(\{[\s\S]*?color:\s*['"]#55e6c8['"][\s\S]*?depthWrite:\s*false/);
  assert.match(source, /new THREE\.Mesh\(new THREE\.BufferGeometry\(\), wayfindingTrailMaterial\)/);
  assert.match(source, /const remainingPoints = wayfindingRoute\.points\.slice\(Math\.max\(0, pointIndex - 1\)\)/);
  assert.match(source, /buildRouteRibbonGeometry\(remainingPoints, \{ width: 0\.17, elevation: 0\.055 \}\)/);
  assert.match(source, /wayfindingTrail\.geometry = nextGeometry/);
  assert.match(source, /previousGeometry\.dispose\(\)/);
});

test('route trail advances only when the station, route or next waypoint changes', () => {
  assert.match(source, /wayfindingTrailStationId === cue\.stationId && wayfindingTrailRoute === wayfindingRoute && wayfindingTrailPointIndex === pointIndex/);
  assert.match(source, /wayfindingTrailPointIndex = pointIndex/);
});

test('route trail hides when wayfinding ends, route is unavailable or interaction range is reached', () => {
  assert.match(source, /if \(!cue \|\| cue\.withinRange \|\| !wayfindingRoute \|\| !routeGuidance \|\| !routeGuidance\.direction\) \{\s*hideWayfindingTrail\(\)/);
  assert.match(source, /wayfindingBeacon\.visible = false;\s*hideWayfindingTrail\(\)/);
});

test('route trail geometry is disposed with the 3D runtime', () => {
  assert.match(source, /wayfindingTrail\.geometry\.dispose\?\.\(\)/);
  assert.match(source, /wayfindingTrailMaterial/);
});
