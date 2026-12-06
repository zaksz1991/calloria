/**
 * CALLORIA v8.19.7 — circle-vs-rectangle player collision and swept movement.
 * Coordinates are world-space X/Z. Obstacles are axis-aligned rectangles.
 */
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function circleIntersectsAabb(x, z, radius, box) {
  if (![x, z, radius, box?.minX, box?.maxX, box?.minZ, box?.maxZ].every(Number.isFinite) || radius < 0) {
    return false;
  }
  const closestX = clamp(x, box.minX, box.maxX);
  const closestZ = clamp(z, box.minZ, box.maxZ);
  const dx = x - closestX;
  const dz = z - closestZ;
  return dx * dx + dz * dz < radius * radius - 1e-10;
}

export function isPlayerPositionBlocked(x, z, world) {
  if (!Number.isFinite(x) || !Number.isFinite(z) || !world?.bounds) return true;
  const radius = Math.max(0, Number(world.playerRadius) || 0);
  const { minX, maxX, minZ, maxZ } = world.bounds;
  if (![minX, maxX, minZ, maxZ].every(Number.isFinite)) return true;
  if (x < minX + radius || x > maxX - radius || z < minZ + radius || z > maxZ - radius) return true;
  for (const obstacle of world.obstacles || []) {
    if (circleIntersectsAabb(x, z, radius, obstacle)) return true;
  }
  return false;
}

/**
 * Move in short swept increments. X and Z are resolved separately per step,
 * preserving wall sliding while preventing frame-sized movement from tunnelling
 * through thin obstacles. The returned coordinates are always collision-safe.
 */
export function movePlayerWithCollision(position, dx, dz, world) {
  if (!position || !Number.isFinite(position.x) || !Number.isFinite(position.z) ||
      !Number.isFinite(dx) || !Number.isFinite(dz) || !world?.bounds) {
    throw new TypeError('A finite player position, movement delta, and collision world are required.');
  }
  const maxStep = Number.isFinite(world.maxStep) && world.maxStep > 0 ? world.maxStep : 0.12;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / maxStep));
  const stepX = dx / steps;
  const stepZ = dz / steps;
  let x = position.x;
  let z = position.z;
  let blockedX = false;
  let blockedZ = false;

  for (let index = 0; index < steps; index += 1) {
    const nextX = x + stepX;
    if (!isPlayerPositionBlocked(nextX, z, world)) x = nextX;
    else blockedX = true;

    const nextZ = z + stepZ;
    if (!isPlayerPositionBlocked(x, nextZ, world)) z = nextZ;
    else blockedZ = true;
  }

  return { x, z, blockedX, blockedZ, steps };
}
