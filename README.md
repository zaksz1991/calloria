# CALLORIA v8.19.9 — Obstacle-Aware Workstation Routing

A focused navigation upgrade for the existing CALLORIA 3D contact-centre floor.

## What changes

- Replaces the direct-to-destination direction cue with an A* route computed against the same collision map used by player movement.
- Guides the player around desks, chairs, reception counters and room partitions instead of pointing through obstacles.
- Blocks diagonal corner-cutting and simplifies the route only where sampled line-of-sight checks remain collision-safe.
- Routes to the safe standing position behind each workstation chair (`station.z + 2.18`), not into the chair collision footprint.
- Changes the navigation arrow to the next route waypoint and displays `TURN LEFT`, `TURN RIGHT` or `GO STRAIGHT` with remaining route distance.
- Moves the 3D destination beacon to the collision-safe route endpoint.
- Replans only when the target workstation changes or the player moves at least 1.6 world units from the current route anchor. Failed plans are cached too, avoiding repeated A* work every frame.
- Preserves existing joystick, sprint, camera look, collision movement, nearest-station callbacks and E / INTERACT workstation entry.

## Package boundary

This is a cumulative source overlay, not a complete CALLORIA application replacement. It contains the production 3D runtime replacement and all four local helper modules required by that runtime, including the v8.19.6–v8.19.8 helpers. It does not include the complete application, `.git`, `public/assets/`, GLB models, environment files, Supabase configuration or Vite project configuration.

## Verification boundary

The bundled tests cover the route planner, collision rules, twelve actual workstation locations, existing wayfinding and multi-touch behavior. They do not replace a full Vite production build, browser/WebGL test, physical Android/iOS test or Vercel deployment.
