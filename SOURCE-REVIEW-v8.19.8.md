# Source review — CALLORIA v8.19.8

## Source basis

The runtime is based on the available v8.19.7 overlay source. It was not retrieved from a live repository checkout.

| File | Base / release | SHA-256 |
|---|---|---|
| `js/production-world.js` base | v8.19.7 | `e49c0c519f45de622cf672619a1b83c6334bfec7a5613a20e072cc12dcd30de2` |
| `js/production-world.js` v8.19.8 | Updated runtime | `5c46783bd18755e6950dc8cf50494ac37a4e88945a60305f769be5d9d43ecd7a` |
| `js/calloria-pointer-ownership-core-v8196.mjs` | carried forward | unchanged from v8.19.7 |
| `js/calloria-player-collision-core-v8197.mjs` | carried forward | unchanged from v8.19.7 |
| `js/calloria-wayfinding-core-v8198.mjs` | new | `94992b3d024731d7fedcf7c395b1f4252fbe0d2a9c30f8db13b17c851c33bff9` |

## Review findings

- The target position is the same safe approach point already used by the interaction calculation: `(station.x, station.z + 2.05)`.
- Relative arrow bearing uses the same yaw sign convention as the existing YXZ camera and player movement code. Positive arrow rotation means turn right.
- The selected nearest station remains the input to the existing `onNearestStation` callback when the player is inside the existing `2.9` interaction radius.
- The existing `onStation` callback and E / INTERACT activation path remain unchanged.
- The 3D marker is presentation-only. It does not add collision or alter player movement.
- The HUD is hidden outside immersive mode; pointer events are disabled so it does not capture touch or mouse gestures.
- The distance display refreshes at a throttled rate. Screen-reader announcements occur only when the target or interaction-ready state changes.
- Marker geometry and materials are included in the runtime's existing disposal registries.

## Scope limitations

- No automatic pathfinding, route planning or player auto-movement is introduced.
- The beacon marks the nearest station's approach point even when another route around furniture may be more convenient; it is a compass cue, not an obstacle-aware route.
- The full repository is not present in this package workspace, so project-wide imports, application-level browser behavior and Vite configuration compatibility have not been verified here.
