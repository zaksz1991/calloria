/**
 * CALLORIA v8.20.0 — visible route-trail geometry.
 * Produces a lightweight X/Z ribbon for rendering on the workplace floor.
 */
const finitePoint = (point) => Boolean(point && Number.isFinite(point.x) && Number.isFinite(point.z));
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/**
 * Convert a polyline into a flat triangle ribbon.
 * The returned position array contains XYZ triples; indices form two triangles
 * per route segment. Duplicate/invalid points are ignored safely.
 */
export function buildRouteRibbonGeometry(points, options = {}) {
  if (!Array.isArray(points)) return { positions: new Float32Array(), indices: new Uint32Array(), pointCount: 0, segmentCount: 0 };
  const width = Number.isFinite(options.width) ? clamp(options.width, 0.04, 0.5) : 0.16;
  const elevation = Number.isFinite(options.elevation) ? clamp(options.elevation, 0.015, 0.2) : 0.055;
  const clean = [];
  for (const point of points) {
    if (!finitePoint(point)) continue;
    const previous = clean[clean.length - 1];
    if (previous && Math.hypot(point.x - previous.x, point.z - previous.z) < 1e-4) continue;
    clean.push({ x: point.x, z: point.z });
  }
  if (clean.length < 2) return { positions: new Float32Array(), indices: new Uint32Array(), pointCount: clean.length, segmentCount: 0 };

  const half = width / 2;
  const positions = new Float32Array(clean.length * 6);
  for (let i = 0; i < clean.length; i += 1) {
    const point = clean[i];
    const previous = clean[Math.max(0, i - 1)];
    const next = clean[Math.min(clean.length - 1, i + 1)];
    const prevDx = point.x - previous.x;
    const prevDz = point.z - previous.z;
    const nextDx = next.x - point.x;
    const nextDz = next.z - point.z;
    const prevLength = Math.hypot(prevDx, prevDz) || 1;
    const nextLength = Math.hypot(nextDx, nextDz) || 1;
    const prevNormal = { x: -prevDz / prevLength, z: prevDx / prevLength };
    const nextNormal = { x: -nextDz / nextLength, z: nextDx / nextLength };
    let nx = prevNormal.x + nextNormal.x;
    let nz = prevNormal.z + nextNormal.z;
    let normalLength = Math.hypot(nx, nz);
    if (normalLength < 1e-5) { nx = nextNormal.x; nz = nextNormal.z; normalLength = 1; }
    nx /= normalLength; nz /= normalLength;
    const alignment = Math.max(0.35, Math.abs(nx * nextNormal.x + nz * nextNormal.z));
    const miter = Math.min(half / alignment, half * 2.5);
    const offsetX = nx * miter;
    const offsetZ = nz * miter;
    const vertex = i * 6;
    positions[vertex] = point.x + offsetX;
    positions[vertex + 1] = elevation;
    positions[vertex + 2] = point.z + offsetZ;
    positions[vertex + 3] = point.x - offsetX;
    positions[vertex + 4] = elevation;
    positions[vertex + 5] = point.z - offsetZ;
  }

  const indices = new Uint32Array((clean.length - 1) * 6);
  for (let i = 0; i < clean.length - 1; i += 1) {
    const left = i * 2;
    const right = left + 1;
    const nextLeft = left + 2;
    const nextRight = left + 3;
    const offset = i * 6;
    indices[offset] = left;
    indices[offset + 1] = right;
    indices[offset + 2] = nextLeft;
    indices[offset + 3] = right;
    indices[offset + 4] = nextRight;
    indices[offset + 5] = nextLeft;
  }
  return { positions, indices, pointCount: clean.length, segmentCount: clean.length - 1, width, elevation };
}
