# CALLORIA v8.20.0 — Source Review

## Source basis

The runtime is based on the v8.19.9 cumulative source overlay, not a live repository pull.

| File | Purpose | SHA-256 |
|---|---|---|
| `js/production-world.js` | Updated 3D runtime with visible route ribbon | `d30f0a43f22f24f39c41e8f46a7efbb9892ac442975022cf2e42c4f19b647884` |
| `js/calloria-route-trail-core-v8200.mjs` | Route polyline-to-ribbon geometry builder | `9e70e6639e3399bda1d2ee34390fc0bb4fd126438d42106c332411f4a3b7af93` |
| `tests/calloria-visible-route-trail-v8200.test.mjs` | New focused tests | `255c79ac389c08636187a885abb9b9d644e7e7fbb5db134f90aa9c386679f13d` |

The v8.19.9 runtime source being extended had SHA-256:

`63cddb7ba0de6af66f7b5e3f3fb10edd89a2b8d9ba69010ae557c525a6836290`

## Engineering review

- The new route geometry is a flat X/Z ribbon, not a billboard or full-screen overlay. It is positioned slightly above the floor to reduce z-fighting.
- The geometry helper filters invalid and duplicate points, bounds width/elevation inputs, produces finite vertices and caps miter expansion at sharp corners.
- Two triangles are generated per path segment. The material is transparent, double-sided and does not write depth.
- The route ribbon is generated from the remaining A* waypoint list. It does not invent a shortcut through desks, chairs or partitions.
- Rebuilds are cached by station ID, route object identity and next waypoint index; normal render frames do not reconstruct the trail.
- When a replacement geometry is installed, the previous geometry is disposed. The current geometry and material are disposed with the world runtime.
- The route trail is hidden if there is no valid route cue, the player is within workstation interaction range, or immersive mode is closed.
- The trail is visual assistance only. Movement remains manual and workstation access continues through the existing E / INTERACT action.

## Compatibility

The prior pointer-ownership, collision movement, nearest-station selection, A* route calculation, arrow guidance, safe approach beacon and touch controls are carried forward. No new dependency, plugin registration, environment variable, database migration or remote service is introduced.

## Limitations

This source snapshot includes the 3D runtime and the related support modules, but not the full app source/build configuration. Full Vite production build, live browser/WebGL rendering, Android/iOS device testing and Vercel deployment are not verified here.
