/**
 * CALLORIA v8.19.9 — obstacle-aware workstation route planning.
 * Uses the existing circle-vs-AABB collision world. All coordinates are X/Z.
 */
import { isPlayerPositionBlocked } from './calloria-player-collision-core-v8197.mjs';

const SQRT2 = Math.SQRT2;
const finitePoint = (point) => point && Number.isFinite(point.x) && Number.isFinite(point.z);
const distance = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);

function nearestWalkablePoint(point, world, cellSize, maxSnapDistance) {
  const bounds = world?.bounds;
  if (!finitePoint(point) || !bounds || ![bounds.minX, bounds.maxX, bounds.minZ, bounds.maxZ].every(Number.isFinite)) return null;
  const width = Math.floor((bounds.maxX - bounds.minX) / cellSize) + 1;
  const height = Math.floor((bounds.maxZ - bounds.minZ) / cellSize) + 1;
  const ix = Math.round((point.x - bounds.minX) / cellSize);
  const iz = Math.round((point.z - bounds.minZ) / cellSize);
  const maxRing = Math.ceil(maxSnapDistance / cellSize);
  let best = null;
  let bestDistance = Infinity;

  for (let ring = 0; ring <= maxRing; ring += 1) {
    for (let dz = -ring; dz <= ring; dz += 1) {
      for (let dx = -ring; dx <= ring; dx += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== ring) continue;
        const xIndex = ix + dx;
        const zIndex = iz + dz;
        if (xIndex < 0 || xIndex >= width || zIndex < 0 || zIndex >= height) continue;
        const candidate = { x: bounds.minX + xIndex * cellSize, z: bounds.minZ + zIndex * cellSize };
        const candidateDistance = distance(point, candidate);
        if (candidateDistance > maxSnapDistance || candidateDistance >= bestDistance) continue;
        if (!isPlayerPositionBlocked(candidate.x, candidate.z, world)) {
          best = { ...candidate, xIndex, zIndex };
          bestDistance = candidateDistance;
        }
      }
    }
    if (best && ring * cellSize > bestDistance + cellSize) break;
  }
  return best ? { ...best, snapDistance: bestDistance, width, height } : null;
}

function lineIsClear(a, b, world, sampleStep = 0.12) {
  const length = distance(a, b);
  const steps = Math.max(1, Math.ceil(length / sampleStep));
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    const x = a.x + (b.x - a.x) * t;
    const z = a.z + (b.z - a.z) * t;
    if (isPlayerPositionBlocked(x, z, world)) return false;
  }
  return true;
}

function simplifyPath(points, world, sampleStep) {
  if (points.length <= 2) return points;
  const output = [points[0]];
  let anchor = 0;
  while (anchor < points.length - 1) {
    let candidate = points.length - 1;
    while (candidate > anchor + 1 && !lineIsClear(points[anchor], points[candidate], world, sampleStep)) candidate -= 1;
    output.push(points[candidate]);
    anchor = candidate;
  }
  return output;
}

class MinHeap {
  constructor() { this.items = []; }
  push(item) {
    const a = this.items;
    a.push(item);
    let index = a.length - 1;
    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (a[parent].f <= item.f) break;
      a[index] = a[parent]; index = parent;
    }
    a[index] = item;
  }
  pop() {
    const a = this.items;
    if (!a.length) return null;
    const root = a[0];
    const tail = a.pop();
    if (a.length) {
      let index = 0;
      while (true) {
        const left = index * 2 + 1;
        const right = left + 1;
        if (left >= a.length) break;
        const child = right < a.length && a[right].f < a[left].f ? right : left;
        if (a[child].f >= tail.f) break;
        a[index] = a[child]; index = child;
      }
      a[index] = tail;
    }
    return root;
  }
  get size() { return this.items.length; }
}

function octile(dx, dz) {
  const x = Math.abs(dx), z = Math.abs(dz);
  return Math.max(x, z) + (SQRT2 - 1) * Math.min(x, z);
}

/**
 * Find a collision-safe route using 8-way A* on a regular grid.
 * Diagonal corner cutting is forbidden and the final polyline is line-of-sight
 * simplified. Returns null when the start or destination cannot be reached.
 */
export function findCollisionAwareRoute(start, goal, world, options = {}) {
  if (!finitePoint(start) || !finitePoint(goal) || !world?.bounds || !Array.isArray(world.obstacles)) return null;
  const cellSize = Number.isFinite(options.cellSize) ? Math.min(1, Math.max(0.2, options.cellSize)) : 0.5;
  const maxSnapDistance = Number.isFinite(options.maxSnapDistance) ? Math.max(cellSize, options.maxSnapDistance) : 2.5;
  const maxExpanded = Number.isFinite(options.maxExpanded) ? Math.max(100, Math.floor(options.maxExpanded)) : 16000;
  const sampleStep = Number.isFinite(options.sampleStep) ? Math.max(0.04, options.sampleStep) : 0.12;
  const snappedStart = nearestWalkablePoint(start, world, cellSize, maxSnapDistance);
  const snappedGoal = nearestWalkablePoint(goal, world, cellSize, maxSnapDistance);
  if (!snappedStart || !snappedGoal) return null;

  const { width, height } = snappedStart;
  if (width !== snappedGoal.width || height !== snappedGoal.height) return null;
  const total = width * height;
  const toId = (x, z) => z * width + x;
  const startId = toId(snappedStart.xIndex, snappedStart.zIndex);
  const goalId = toId(snappedGoal.xIndex, snappedGoal.zIndex);
  const worldPoint = (id) => ({ x: world.bounds.minX + (id % width) * cellSize, z: world.bounds.minZ + Math.floor(id / width) * cellSize });

  if (startId === goalId) {
    return { points: [worldPoint(startId)], length: distance(start, worldPoint(startId)), directDistance: distance(start, goal), snappedStart: worldPoint(startId), goal: worldPoint(goalId), goalSnapDistance: snappedGoal.snapDistance, expandedNodes: 0, cellSize };
  }

  const gScore = new Float64Array(total); gScore.fill(Infinity); gScore[startId] = 0;
  const parent = new Int32Array(total); parent.fill(-1);
  const closed = new Uint8Array(total);
  const open = new MinHeap();
  open.push({ id: startId, f: octile(snappedGoal.xIndex - snappedStart.xIndex, snappedGoal.zIndex - snappedStart.zIndex), g: 0 });
  const directions = [
    [-1, 0, 1], [1, 0, 1], [0, -1, 1], [0, 1, 1],
    [-1, -1, SQRT2], [1, -1, SQRT2], [-1, 1, SQRT2], [1, 1, SQRT2]
  ];
  let expandedNodes = 0;
  let found = false;

  while (open.size && expandedNodes < maxExpanded) {
    const current = open.pop();
    if (!current || closed[current.id] || current.g > gScore[current.id] + 1e-9) continue;
    if (current.id === goalId) { found = true; break; }
    closed[current.id] = 1; expandedNodes += 1;
    const cx = current.id % width;
    const cz = Math.floor(current.id / width);

    for (const [dx, dz, movementCost] of directions) {
      const nx = cx + dx, nz = cz + dz;
      if (nx < 0 || nx >= width || nz < 0 || nz >= height) continue;
      const nextId = toId(nx, nz);
      if (closed[nextId]) continue;
      const nextPoint = worldPoint(nextId);
      if (isPlayerPositionBlocked(nextPoint.x, nextPoint.z, world)) continue;
      // A diagonal may pass only when both adjacent cardinal cells are clear.
      if (dx && dz) {
        const sideA = worldPoint(toId(cx + dx, cz));
        const sideB = worldPoint(toId(cx, cz + dz));
        if (isPlayerPositionBlocked(sideA.x, sideA.z, world) || isPlayerPositionBlocked(sideB.x, sideB.z, world)) continue;
      }
      const tentative = current.g + movementCost;
      if (tentative + 1e-9 >= gScore[nextId]) continue;
      parent[nextId] = current.id;
      gScore[nextId] = tentative;
      const heuristic = octile(snappedGoal.xIndex - nx, snappedGoal.zIndex - nz);
      open.push({ id: nextId, g: tentative, f: tentative + heuristic });
    }
  }
  if (!found) return null;

  const gridPath = [];
  let cursor = goalId;
  while (cursor !== -1) {
    gridPath.push(worldPoint(cursor));
    if (cursor === startId) break;
    cursor = parent[cursor];
  }
  if (!gridPath.length || (gridPath[gridPath.length - 1].x !== snappedStart.x || gridPath[gridPath.length - 1].z !== snappedStart.z)) return null;
  gridPath.reverse();
  const simplified = simplifyPath(gridPath, world, sampleStep);
  let length = distance(start, simplified[0]);
  for (let i = 1; i < simplified.length; i += 1) length += distance(simplified[i - 1], simplified[i]);
  return {
    points: simplified,
    length,
    directDistance: distance(start, goal),
    snappedStart: simplified[0],
    goal: simplified[simplified.length - 1],
    goalSnapDistance: distance(goal, simplified[simplified.length - 1]),
    expandedNodes,
    cellSize
  };
}

/** Select the next unpassed turn / endpoint and describe it relative to yaw. */
export function getRouteGuidance(player, route, options = {}) {
  if (!finitePoint(player) || !Number.isFinite(player.yaw) || !Array.isArray(route?.points) || !route.points.length) return null;
  const arrivalRadius = Number.isFinite(options.arrivalRadius) ? Math.max(0.15, options.arrivalRadius) : 0.85;
  // The first point is the route origin, not a steering destination.
  let index = Math.min(1, route.points.length - 1);
  while (index < route.points.length - 1 && distance(player, route.points[index]) <= arrivalRadius) index += 1;
  const target = route.points[index];
  const dx = target.x - player.x;
  const dz = target.z - player.z;
  const worldBearing = Math.atan2(dx, -dz);
  let relative = ((worldBearing + player.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  const remainingDistance = Math.hypot(dx, dz) + route.points.slice(index + 1).reduce((sum, point, offset) => sum + distance(route.points[index + offset], point), 0);
  const direction = relative < -0.38 ? 'TURN LEFT' : relative > 0.38 ? 'TURN RIGHT' : 'GO STRAIGHT';
  return {
    x: target.x,
    z: target.z,
    pointIndex: index,
    bearingRadians: relative,
    bearingDegrees: Number((relative * 180 / Math.PI).toFixed(1)),
    remainingDistance,
    distanceDisplay: Number(remainingDistance.toFixed(1)),
    direction,
    finalWaypoint: index === route.points.length - 1
  };
}
