# CALLORIA v8.20.0 — Visible Workstation Route Trail

This cumulative source overlay extends v8.19.9 with a visible floor-level route ribbon in the 3D workplace. The existing A* route planner still determines the collision-safe path; the new feature renders its remaining waypoints as a low-profile teal path on the floor.

## User-facing change

When the player enters the 3D workplace in immersive mode and a clear route to a workstation exists, CALLORIA draws the remaining route on the floor. The trail advances when the next waypoint changes, disappears when the destination is in interaction range, and is hidden when there is no route or immersive navigation is closed.

The existing direction arrow, distance, target label, route beacon, collision movement, joystick, sprint, multi-touch ownership and E / INTERACT behaviour remain in place. The trail is visual guidance only; it does not move the player or open a workstation automatically.

## Package contents

- `js/production-world.js` — updated 3D runtime; includes the carried-forward pointer, collision, waypoint and A* integrations plus the visible route ribbon.
- `js/calloria-route-trail-core-v8200.mjs` — dependency-free route-ribbon geometry builder.
- `tests/calloria-visible-route-trail-v8200.test.mjs` — focused geometry and runtime integration tests.
- Prior v8.19.6–v8.19.9 support modules and regression tests.
- Source review, installation steps, changelog and verification report.

## Requirements

No additional npm dependency, environment variable, database migration, Supabase deployment or Vite plugin is required. The new module is imported directly by `js/production-world.js`.

## Verification boundary

The included Node test suite, JavaScript syntax checks and local relative-import checks were run against this overlay. The complete application package/build configuration is not present in this overlay, so a full Vite production build, live WebGL rendering, physical Android/iOS testing and Vercel deployment have not been verified.
