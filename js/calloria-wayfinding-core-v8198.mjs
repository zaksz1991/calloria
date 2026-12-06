/**
 * CALLORIA v8.19.8 — nearest-workstation wayfinding cue.
 * World convention: yaw 0 faces toward negative Z; positive bearing turns right.
 */
const TAU = Math.PI * 2;

function normalizeAngle(angle) {
  return ((angle + Math.PI) % TAU + TAU) % TAU - Math.PI;
}

export function getWayfindingCue(player, stations, interactionRadius = 2.9) {
  if (!player || ![player.x, player.z, player.yaw].every(Number.isFinite) || !Array.isArray(stations)) {
    return null;
  }
  const radius = Number.isFinite(interactionRadius) && interactionRadius >= 0 ? interactionRadius : 2.9;
  let nearest = null;
  let nearestDistance = Infinity;

  for (const station of stations) {
    if (!station || !Number.isFinite(station.x) || !Number.isFinite(station.z)) continue;
    // Stand on the clear positive-Z side of the workstation, not inside its desk footprint.
    const targetX = station.x;
    const targetZ = station.z + 2.05;
    const dx = targetX - player.x;
    const dz = targetZ - player.z;
    const distance = Math.hypot(dx, dz);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      const worldBearing = Math.atan2(dx, -dz);
      const relativeBearing = normalizeAngle(worldBearing + player.yaw);
      nearest = {
        station,
        stationId: station.id ?? null,
        stationLabel: String(station.label || `Station ${station.id ?? ''}`).trim(),
        department: String(station.department || ''),
        x: targetX,
        z: targetZ,
        distance,
        distanceDisplay: Number(distance.toFixed(1)),
        bearingRadians: relativeBearing,
        bearingDegrees: Number((relativeBearing * 180 / Math.PI).toFixed(1)),
        withinRange: distance <= radius,
        state: distance <= radius ? 'ready' : 'approach'
      };
    }
  }
  return nearest;
}

export { normalizeAngle as normalizeWayfindingAngle };
