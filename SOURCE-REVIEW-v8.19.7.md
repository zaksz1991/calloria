# Source review — CALLORIA v8.19.7

## Source basis

The runtime was prepared from the available v8.19.6 overlay file, not from a live checkout. Compare this exact base checksum with the local file before replacing it.

| File | Base v8.19.6 | v8.19.7 |
|---|---:|---:|
| `js/production-world.js` | 77,072 bytes; SHA-256 `618d3c28104abc7ad16c1d3d41df467088dbd547f60376dac6e83b9b76df75b7` | 77,409 bytes; SHA-256 `e49c0c519f45de622cf672619a1b83c6334bfec7a5613a20e072cc12dcd30de2` |
| `js/calloria-pointer-ownership-core-v8196.mjs` | Carried forward unchanged | 549 bytes; SHA-256 `fc830434d30aa97e31bc4e9ba3c935fa215eb024fe1ef81cd93a6ec33a25889d` |
| `js/calloria-player-collision-core-v8197.mjs` | — | 2,437 bytes; SHA-256 `4c9ef73ef865673a4fd6a8ffe62815ecf6aa9dd1ef08c719c01cea07840a667d` |

## Reviewed behavior

- The old center-point `isBlocked` checks are removed from player movement.
- Player movement now uses a 0.36-world-unit circular footprint against authored axis-aligned collision rectangles.
- Collision footprints cover 12 desk/chair areas, reception counter and the fixed room partitions already blocked by the prior controller.
- Movement is swept in increments no larger than 0.12 world units, with X/Z resolution separated to preserve wall sliding.
- Each of the 12 existing workstation approach positions is tested and remains reachable through the central aisle.
- The v8.19.6 camera, joystick, sprint pointer ownership and lifecycle-reset logic are preserved.

## Scope limitations

The authored collision map covers primary walkable obstructions, not every decorative mesh, plant, bollard, staff avatar or prop in the 3D scene. No complete physics engine or 3D rigid-body system is introduced. Visual inspection and physical device testing remain necessary.
