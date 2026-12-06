# CALLORIA v8.20.0 — Visible Workstation Route Trail

## Added

- A floor-level teal route ribbon rendered from the existing collision-aware A* route.
- A pure geometry helper that converts remaining route waypoints to a joined triangle ribbon.
- Route geometry caching keyed by station, route instance and next waypoint to avoid rebuilding the mesh every render frame.

## Behaviour

- The trail follows the remaining planned route and preserves the collision-safe waypoint geometry.
- The visible trail advances when the next route waypoint changes.
- The trail hides when the player reaches interaction range, the route is unavailable, there is no navigation cue, or immersive mode ends.
- Old dynamic geometry is disposed when replaced, and the active geometry/material are disposed with the 3D runtime.
- Existing arrow, distance HUD, destination beacon, workstation callbacks and manual controls are unchanged.

## Compatibility

- No new runtime package, Vite plugin, environment setting, database change or external service.
- The new core module is imported by `js/production-world.js`.
- Full app build and live device validation remain external acceptance steps.
