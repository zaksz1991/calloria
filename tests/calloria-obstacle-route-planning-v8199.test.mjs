import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { findCollisionAwareRoute, getRouteGuidance } from '../js/calloria-route-planning-core-v8199.mjs';
import { isPlayerPositionBlocked } from '../js/calloria-player-collision-core-v8197.mjs';

const world = (overrides = {}) => ({
  bounds: { minX: -5, maxX: 5, minZ: -5, maxZ: 5 },
  playerRadius: 0.2,
  maxStep: 0.12,
  obstacles: [{ minX: -0.5, maxX: 0.5, minZ: -3.5, maxZ: 3.5 }],
  ...overrides
});
const source = await readFile(new URL('../js/production-world.js', import.meta.url), 'utf8');
const near = (a, b, epsilon = 1e-6) => assert.ok(Math.abs(a - b) <= epsilon, `${a} is not within ${epsilon} of ${b}`);

function assertRouteClear(route, collisionWorld) {
  assert.ok(route && route.points.length >= 2);
  for (let i = 1; i < route.points.length; i += 1) {
    const a = route.points[i - 1], b = route.points[i];
    const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.04));
    for (let n = 0; n <= steps; n += 1) {
      const t = n / steps;
      assert.equal(isPlayerPositionBlocked(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, collisionWorld), false);
    }
  }
}

test('A* route goes around a blocking wall instead of pointing through it', () => {
  const map = world();
  const route = findCollisionAwareRoute({ x: -2, z: 0 }, { x: 2, z: 0 }, map, { cellSize: 0.25 });
  assert.ok(route);
  assert.ok(route.length > 4.5, `expected a detour, got ${route.length}`);
  assert.ok(route.points.some((point) => Math.abs(point.z) > 3.5), 'route should go around a wall end');
  assertRouteClear(route, map);
});

test('route simplification preserves collision clearance along every segment', () => {
  const map = world({ obstacles: [
    { minX: -0.6, maxX: 0.6, minZ: -4.8, maxZ: -0.6 },
    { minX: -0.6, maxX: 0.6, minZ: 0.6, maxZ: 4.8 }
  ] });
  const route = findCollisionAwareRoute({ x: -3, z: 0 }, { x: 3, z: 0 }, map, { cellSize: 0.25 });
  assert.ok(route);
  assertRouteClear(route, map);
});

test('diagonal corner cutting is prevented', () => {
  const map = world({
    bounds: { minX: 0, maxX: 2, minZ: 0, maxZ: 2 },
    playerRadius: 0,
    obstacles: [
      { minX: 0.5, maxX: 1.0, minZ: 0, maxZ: 0.5 },
      { minX: 0, maxX: 0.5, minZ: 0.5, maxZ: 1.0 }
    ]
  });
  const route = findCollisionAwareRoute({ x: 0, z: 0 }, { x: 1, z: 1 }, map, { cellSize: 0.5, maxSnapDistance: 0.5 });
  assert.ok(route);
  assertRouteClear(route, map);
});

test('destination inside an obstacle is snapped to a nearby walkable approach point', () => {
  const map = world();
  const route = findCollisionAwareRoute({ x: -2, z: 0 }, { x: 0, z: 0 }, map, { cellSize: 0.25, maxSnapDistance: 1.5 });
  assert.ok(route);
  assert.ok(route.goalSnapDistance > 0);
  assert.equal(isPlayerPositionBlocked(route.goal.x, route.goal.z, map), false);
});

test('route points remain inside collision-world bounds and outside all obstacles', () => {
  const map = world();
  const route = findCollisionAwareRoute({ x: -4.5, z: -4.5 }, { x: 4.5, z: 4.5 }, map, { cellSize: 0.5 });
  assert.ok(route);
  for (const point of route.points) assert.equal(isPlayerPositionBlocked(point.x, point.z, map), false);
});

test('route returns null for malformed inputs or unreachable goals', () => {
  const map = world();
  assert.equal(findCollisionAwareRoute(null, { x: 1, z: 1 }, map), null);
  assert.equal(findCollisionAwareRoute({ x: NaN, z: 0 }, { x: 1, z: 1 }, map), null);
  const sealed = world({ obstacles: [{ minX: -4.8, maxX: 4.8, minZ: -0.2, maxZ: 0.2 }] });
  assert.equal(findCollisionAwareRoute({ x: 0, z: -2 }, { x: 0, z: 2 }, sealed, { maxSnapDistance: 0.7 }), null);
});

test('start and destination can be safely snapped to traversable grid cells', () => {
  const map = world();
  const route = findCollisionAwareRoute({ x: -0.45, z: 0 }, { x: 0.45, z: 0 }, map, { cellSize: 0.25, maxSnapDistance: 1.5 });
  assert.ok(route);
  assert.equal(isPlayerPositionBlocked(route.snappedStart.x, route.snappedStart.z, map), false);
  assert.equal(isPlayerPositionBlocked(route.goal.x, route.goal.z, map), false);
});

test('route guidance chooses the next turn and derives relative steering', () => {
  const route = { points: [{ x: 0, z: 0 }, { x: -2, z: -2 }, { x: -2, z: -4 }], length: 4.8 };
  const guidance = getRouteGuidance({ x: 0, z: 0, yaw: 0 }, route, { arrivalRadius: 0.2 });
  assert.equal(guidance.direction, 'TURN LEFT');
  near(guidance.bearingDegrees, -45);
  assert.equal(guidance.finalWaypoint, false);
});

test('route guidance advances to the next point after reaching a waypoint', () => {
  const route = { points: [{ x: 0, z: 0 }, { x: 0, z: -2 }, { x: 2, z: -2 }] };
  const guidance = getRouteGuidance({ x: 0, z: -1.9, yaw: 0 }, route, { arrivalRadius: 0.25 });
  assert.equal(guidance.pointIndex, 2);
  assert.equal(guidance.direction, 'TURN RIGHT');
  assert.equal(guidance.finalWaypoint, true);
});

test('guidance validates missing or malformed route data', () => {
  assert.equal(getRouteGuidance(null, { points: [] }), null);
  assert.equal(getRouteGuidance({ x: 0, z: 0, yaw: NaN }, { points: [{ x: 1, z: 1 }] }), null);
  assert.equal(getRouteGuidance({ x: 0, z: 0, yaw: 0 }, { points: [] }), null);
});

test('runtime imports route planner and caches planning until meaningful player movement', () => {
  assert.match(source, /import\s*\{\s*findCollisionAwareRoute,\s*getRouteGuidance\s*\}\s*from\s*['"]\.\/calloria-route-planning-core-v8199\.mjs['"]/);
  assert.match(source, /findCollisionAwareRoute\([\s\S]*?\{ x: cue\.x, z: cue\.station\.z \+ 2\.18 \}[\s\S]*?cellSize: 0\.25[\s\S]*?maxExpanded:\s*16000/);
  assert.match(source, /routeDrift\s*>=\s*1\.6/);
  assert.match(source, /wayfindingRoutePlanned = true/);
});

test('runtime directs the arrow to the next route waypoint and beacon to a safe endpoint', () => {
  assert.match(source, /const routeGuidance = wayfindingRoute \? getRouteGuidance\(player, wayfindingRoute\) : null/);
  assert.match(source, /wayfindingBeacon\.position\.set\(beaconTarget\.x, 0, beaconTarget\.z\)/);
  assert.match(source, /wayfindingArrow\.style\.transform = `rotate\(\$\{bearing\}deg\)`/);
  assert.match(source, /routeGuidance\.direction/);
});

test('route cache resets when immersive wayfinding is hidden', () => {
  assert.match(source, /wayfindingRoute = null;\s*wayfindingRoutePlanned = false;\s*wayfindingRouteStationId = null;\s*wayfindingRouteAnchor = null/);
});

test('all twelve production workstations have a collision-safe route from reception spawn', () => {
  const xPositions = [-8.5, -2.8, 2.9, 8.6];
  const zPositions = [-6.4, -0.4, 5.6];
  const stations = zPositions.flatMap((z) => xPositions.map((x) => ({ x, z })));
  const productionWorld = {
    bounds: { minX: -19, maxX: 19, minZ: -16, maxZ: 16 },
    playerRadius: 0.36,
    maxStep: 0.12,
    obstacles: [
      ...stations.map((station) => ({ minX: station.x - 1.4, maxX: station.x + 1.4, minZ: station.z - 0.76, maxZ: station.z + 1.82 })),
      { minX: -17.65, maxX: -12.35, minZ: 11.12, maxZ: 12.66 },
      { minX: 9.2, maxX: 17, minZ: -14.7, maxZ: -7.75 },
      { minX: -17, maxX: -9.2, minZ: -14.8, maxZ: -14 },
      { minX: 16.65, maxX: 17.3, minZ: -4.8, maxZ: 4.9 },
      { minX: 16.65, maxX: 17.3, minZ: 5.1, maxZ: 11.2 }
    ]
  };
  for (const station of stations) {
    const route = findCollisionAwareRoute({ x: 0, z: 15 }, { x: station.x, z: station.z + 2.18 }, productionWorld, { cellSize: 0.25, maxSnapDistance: 2.5, maxExpanded: 16000 });
    assert.ok(route, `no route to workstation at ${station.x}, ${station.z}`);
    assert.ok(route.length > 0);
    assert.ok(route.goalSnapDistance <= 2.5);
    assert.ok(Math.hypot(route.goal.x - station.x, route.goal.z - (station.z + 2.18)) <= 0.25);
    assertRouteClear(route, productionWorld);
  }
});
