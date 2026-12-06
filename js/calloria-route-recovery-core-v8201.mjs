/**
 * CALLORIA v8.20.1 — off-route detection and throttled recovery policy.
 * Coordinates use the workplace X/Z plane.
 */
const finitePoint = (point) => Boolean(point && Number.isFinite(point.x) && Number.isFinite(point.z));
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function distanceToSegment(point, start, end) {
  const dx = end.x - start.x;
  const dz = end.z - start.z;
  const lengthSquared = dx * dx + dz * dz;
  if (lengthSquared <= 1e-12) return Math.hypot(point.x - start.x, point.z - start.z);
  const projection = clamp(((point.x - start.x) * dx + (point.z - start.z) * dz) / lengthSquared, 0, 1);
  const nearestX = start.x + dx * projection;
  const nearestZ = start.z + dz * projection;
  return Math.hypot(point.x - nearestX, point.z - nearestZ);
}

/**
 * Return the shortest distance from the player to the uncompleted route.
 * pointIndex is the next steering waypoint returned by getRouteGuidance;
 * earlier segments are ignored so walking back near a passed segment cannot
 * disguise a deviation from the route ahead.
 */
export function getDistanceToRemainingRoute(player, route, pointIndex = 1) {
  if (!finitePoint(player) || !Array.isArray(route?.points) || route.points.length === 0) return null;
  if (!route.points.every(finitePoint)) return null;
  const points = route.points;
  if (points.length === 1) return Math.hypot(player.x - points[0].x, player.z - points[0].z);
  const nextIndex = Number.isFinite(pointIndex) ? Math.floor(pointIndex) : 1;
  const firstSegment = clamp(nextIndex - 1, 0, points.length - 2);
  let nearest = Infinity;
  for (let index = firstSegment; index < points.length - 1; index += 1) {
    nearest = Math.min(nearest, distanceToSegment(player, points[index], points[index + 1]));
  }
  return Number.isFinite(nearest) ? nearest : null;
}

/**
 * Avoid continuous A* recalculation while still recovering quickly when the
 * player leaves the remaining route. Defaults are tuned for the 3D floor.
 */
export function shouldReplanForDeviation(deviation, lastPlannedAt, now, options = {}) {
  if (![deviation, lastPlannedAt, now].every(Number.isFinite)) return false;
  const threshold = Number.isFinite(options.threshold) ? clamp(options.threshold, 0.25, 4) : 0.95;
  const cooldownMs = Number.isFinite(options.cooldownMs) ? clamp(options.cooldownMs, 250, 5000) : 900;
  return deviation >= threshold && now >= lastPlannedAt && now - lastPlannedAt >= cooldownMs;
}
