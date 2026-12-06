# CALLORIA v8.19.7 — Player Collision & Navigation

## Changes

- Replaces point-only player collision with a configurable circular player footprint in the X/Z plane.
- Adds explicit collision footprints for all 12 workstations, their chair/desk envelope, the reception counter and authored room partitions.
- Uses short swept movement substeps to prevent frame-sized movement from passing through thin obstacles.
- Resolves X and Z independently so players can slide along blocked surfaces rather than sticking on every corner.
- Keeps a clear standing position behind each workstation chair so the existing nearest-station interaction range remains usable.
- Preserves keyboard, joystick, sprint, camera-look and pointer-ownership behavior from v8.19.6.

## Not included

- No changes to recruitment, CRM, workforce or Supabase data.
- No new Vite plugin, package dependency, environment variable or migration.
- No claim of physical-device testing, full-repository build success or deployment.
