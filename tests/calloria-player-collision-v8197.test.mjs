import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  circleIntersectsAabb,
  isPlayerPositionBlocked,
  movePlayerWithCollision
} from '../js/calloria-player-collision-core-v8197.mjs';

const makeWorld = (overrides = {}) => ({
  bounds: { minX: -10, maxX: 10, minZ: -10, maxZ: 10 },
  playerRadius: 0.5,
  maxStep: 0.1,
  obstacles: [{ minX: -0.5, maxX: 0.5, minZ: -1, maxZ: 1 }],
  ...overrides
});

test('circle/AABB detects an actual overlap', () => {
  assert.equal(circleIntersectsAabb(0.9, 0, 0.5, { minX: -0.5, maxX: 0.5, minZ: -1, maxZ: 1 }), true);
});

test('circle/AABB treats exact tangency as passable', () => {
  assert.equal(circleIntersectsAabb(1, 0, 0.5, { minX: -0.5, maxX: 0.5, minZ: -1, maxZ: 1 }), false);
});

test('circle/AABB does not block a nearby diagonal point outside the radius', () => {
  assert.equal(circleIntersectsAabb(0.9, 1.4, 0.5, { minX: -0.5, maxX: 0.5, minZ: -1, maxZ: 1 }), false);
});

test('invalid obstacle coordinates fail closed', () => {
  assert.equal(circleIntersectsAabb(0, 0, 1, { minX: NaN, maxX: 1, minZ: 0, maxZ: 1 }), false);
});

test('player radius is respected at each world boundary', () => {
  const world = makeWorld({ obstacles: [] });
  assert.equal(isPlayerPositionBlocked(-9.6, 0, world), true);
  assert.equal(isPlayerPositionBlocked(9.6, 0, world), true);
  assert.equal(isPlayerPositionBlocked(0, -9.6, world), true);
  assert.equal(isPlayerPositionBlocked(0, 9.6, world), true);
  assert.equal(isPlayerPositionBlocked(0, 0, world), false);
});

test('player is blocked when its capsule overlaps an obstacle', () => {
  assert.equal(isPlayerPositionBlocked(0.9, 0, makeWorld()), true);
});

test('player remains clear when its capsule does not reach an obstacle', () => {
  assert.equal(isPlayerPositionBlocked(1.01, 1.4, makeWorld()), false);
});

test('clear movement preserves the requested world-space delta', () => {
  const moved = movePlayerWithCollision({ x: -4, z: 3 }, 1.25, -0.75, makeWorld({ obstacles: [] }));
  assert.ok(Math.abs(moved.x - -2.75) < 1e-9);
  assert.ok(Math.abs(moved.z - 2.25) < 1e-9);
  assert.equal(moved.blockedX, false);
  assert.equal(moved.blockedZ, false);
});

test('movement stops before crossing a solid obstacle', () => {
  const moved = movePlayerWithCollision({ x: -3, z: 0 }, 6, 0, makeWorld());
  assert.equal(moved.blockedX, true);
  assert.ok(moved.x <= -1.0 + 1e-9);
  assert.equal(isPlayerPositionBlocked(moved.x, moved.z, makeWorld()), false);
});

test('swept substeps prevent tunnelling through a thin obstacle', () => {
  const world = makeWorld({
    playerRadius: 0.2,
    maxStep: 0.04,
    obstacles: [{ minX: -0.03, maxX: 0.03, minZ: -2, maxZ: 2 }]
  });
  const moved = movePlayerWithCollision({ x: -2, z: 0 }, 4, 0, world);
  assert.ok(moved.steps >= 100);
  assert.equal(moved.blockedX, true);
  assert.ok(moved.x < -0.22);
  assert.equal(isPlayerPositionBlocked(moved.x, moved.z, world), false);
});

test('axis-separated resolution allows sliding alongside a wall', () => {
  const world = makeWorld({
    playerRadius: 0.25,
    obstacles: [{ minX: -0.2, maxX: 0.2, minZ: -3, maxZ: 3 }]
  });
  const moved = movePlayerWithCollision({ x: -2, z: 0 }, 3, 1, world);
  assert.equal(moved.blockedX, true);
  assert.ok(moved.z > 0.95);
  assert.ok(moved.x < -0.44);
  assert.equal(isPlayerPositionBlocked(moved.x, moved.z, world), false);
});

test('large movement deltas are subdivided and remain inside world bounds', () => {
  const world = makeWorld({ obstacles: [], maxStep: 0.12 });
  const moved = movePlayerWithCollision({ x: 0, z: 0 }, 50, -50, world);
  assert.ok(moved.steps > 100);
  assert.ok(moved.x <= 9.5);
  assert.ok(moved.z >= -9.5);
  assert.equal(isPlayerPositionBlocked(moved.x, moved.z, world), false);
});

test('invalid movement requests are rejected', () => {
  assert.throws(() => movePlayerWithCollision({ x: NaN, z: 0 }, 1, 0, makeWorld()), TypeError);
  assert.throws(() => movePlayerWithCollision({ x: 0, z: 0 }, Infinity, 0, makeWorld()), TypeError);
});

test('approach side behind a station chair remains reachable for interaction', () => {
  const stationWorld = makeWorld({
    playerRadius: 0.36,
    obstacles: [{ minX: -1.4, maxX: 1.4, minZ: -0.76, maxZ: 1.82 }]
  });
  const moved = movePlayerWithCollision({ x: 0, z: 3 }, 0, -0.82, stationWorld);
  assert.ok(moved.z >= 2.18 - 1e-8);
  assert.equal(isPlayerPositionBlocked(moved.x, moved.z, stationWorld), false);
  assert.ok(Math.abs(moved.z - 2.05) <= 2.9);
});

test('approach side cannot pass through the desk and chair footprint', () => {
  const stationWorld = makeWorld({
    playerRadius: 0.36,
    obstacles: [{ minX: -1.4, maxX: 1.4, minZ: -0.76, maxZ: 1.82 }]
  });
  const moved = movePlayerWithCollision({ x: 0, z: 3 }, 0, -3.5, stationWorld);
  assert.ok(moved.z > 2.17);
  assert.equal(isPlayerPositionBlocked(moved.x, moved.z, stationWorld), false);
});

test('all twelve workstation approach points remain collision-safe', () => {
  const xPositions = [-8.5, -2.8, 2.9, 8.6];
  const zPositions = [-6.4, -0.4, 5.6];
  const obstacles = [];
  for (const z of zPositions) {
    for (const x of xPositions) {
      obstacles.push({ minX: x - 1.4, maxX: x + 1.4, minZ: z - 0.76, maxZ: z + 1.82 });
    }
  }
  const world = makeWorld({
    bounds: { minX: -19, maxX: 19, minZ: -16, maxZ: 16 },
    playerRadius: 0.36,
    obstacles
  });
  for (const z of zPositions) {
    for (const x of xPositions) {
      const standingPoint = { x, z: z + 2.18 };
      assert.equal(isPlayerPositionBlocked(standingPoint.x, standingPoint.z, world), false, `station at ${x}, ${z}`);
      assert.ok(Math.hypot(standingPoint.x - x, standingPoint.z - (z + 2.05)) < 0.2);
    }
  }
});

test('all twelve workstation stations are reachable through the central aisle', () => {
  const xPositions = [-8.5, -2.8, 2.9, 8.6];
  const zPositions = [-6.4, -0.4, 5.6];
  const obstacles = [];
  for (const z of zPositions) {
    for (const x of xPositions) {
      obstacles.push({ minX: x - 1.4, maxX: x + 1.4, minZ: z - 0.76, maxZ: z + 1.82 });
    }
  }
  const world = makeWorld({
    bounds: { minX: -19, maxX: 19, minZ: -16, maxZ: 16 },
    playerRadius: 0.36,
    maxStep: 0.12,
    obstacles
  });
  for (const z of zPositions) {
    for (const x of xPositions) {
      const downAisle = movePlayerWithCollision({ x: 0, z: 15 }, 0, (z + 2.18) - 15, world);
      const acrossAisle = movePlayerWithCollision({ x: downAisle.x, z: downAisle.z }, x, 0, world);
      assert.ok(Math.abs(acrossAisle.x - x) < 1e-7, `station X ${x}, Z ${z}`);
      assert.ok(Math.abs(acrossAisle.z - (z + 2.18)) < 1e-7, `station X ${x}, Z ${z}`);
      assert.equal(isPlayerPositionBlocked(acrossAisle.x, acrossAisle.z, world), false);
    }
  }
});

test('runtime imports the collision engine and moves the player through it', async () => {
  const source = await readFile(new URL('../js/production-world.js', import.meta.url), 'utf8');
  assert.match(source, /import\s*\{\s*movePlayerWithCollision\s*\}\s*from\s*['"]\.\/calloria-player-collision-core-v8197\.mjs['"]/);
  assert.match(source, /playerRadius:\s*0\.36/);
  assert.match(source, /maxStep:\s*0\.12/);
  assert.match(source, /stations\.map\(\(station\)\s*=>/);
  assert.match(source, /minZ:\s*station\.z\s*-\s*0\.76,\s*maxZ:\s*station\.z\s*\+\s*1\.82/);
  assert.match(source, /const moved = movePlayerWithCollision\(\{ x: player\.x, z: player\.z \}, dx, dz, collisionWorld\)/);
  assert.doesNotMatch(source, /function isBlocked\(/);
});
