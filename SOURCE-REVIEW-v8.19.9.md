# Source review — CALLORIA v8.19.9

## Source basis

The replacement runtime is based on the exact v8.19.8 overlay source included in the preceding release package. It is not a live-repository pull.

| File | Role | SHA-256 |
|---|---|---|
| `js/production-world.js` | Updated 3D runtime with route cache and waypoint HUD | `63cddb7ba0de6af66f7b5e3f3fb10edd89a2b8d9ba69010ae557c525a6836290` |
| `js/calloria-route-planning-core-v8199.mjs` | New A* route planner and waypoint guidance | `add1949bba50c3f272785129338cb0820497761527e85e756af17f14dd2e1ac3` |
| `js/calloria-pointer-ownership-core-v8196.mjs` | Carried-forward independent pointer ownership | `fc830434d30aa97e31bc4e9ba3c935fa215eb024fe1ef81cd93a6ec33a25889d` |
| `js/calloria-player-collision-core-v8197.mjs` | Carried-forward circle/AABB collision and swept movement | `4c9ef73ef865673a4fd6a8ffe62815ecf6aa9dd1ef08c719c01cea07840a667d` |
| `js/calloria-wayfinding-core-v8198.mjs` | Carried-forward nearest-station selection and direction calculation | `94992b3d024731d7fedcf7c395b1f4252fbe0d2a9c30f8db13b17c851c33bff9` |

### Runtime base checksum

The exact v8.19.8 `js/production-world.js` base SHA-256 is:

`5c46783bd18755e6950dc8cf50494ac37a4e88945a60305f769be5d9d43ecd7a`

Compare this before replacing an existing project runtime. A mismatch may indicate intervening changes.

## Engineering review

- The A* planner uses the same world bounds, player radius and axis-aligned obstacle footprints as the movement collision engine.
- The planning grid uses 0.25-world-unit cells for station approach precision.
- Eight-way movement is supported. Diagonal steps are rejected if either adjacent cardinal cell is blocked, preventing corner cutting.
- Start and destination points are snapped to nearby walkable cells. A destination that cannot be approached within the configured snap radius returns no route.
- A* paths are simplified only when sampled line-of-sight checks remain collision-free (sample spacing no greater than 0.12 world units).
- The destination is the safe standing position behind the chair (`station.z + 2.18`), consistent with the v8.19.7 collision tests. The previous v8.19.8 direct cue used `station.z + 2.05`, which can overlap the collision radius; the route endpoint now resolves to a legal point.
- The arrow points to the next unpassed route waypoint and classifies the relative direction as left, right or straight.
- Remaining distance follows the planned waypoint path, rather than the straight-line distance through furniture.
- The 3D beacon is positioned at the final collision-safe route point.
- Route planning is cached. It is recalculated when the target station changes or the player moves 1.6 world units from the planning anchor. A failed plan is cached too, avoiding repeated search attempts every frame.
- The existing 2.9-unit interaction range, nearest-station callback and E / INTERACT action are preserved. Route guidance does not auto-move the player or open a workstation.

## Verification results

- 61 cumulative Node tests passed, including all 12 production workstation routes from the reception spawn.
- 5 JavaScript / MJS source files passed `node --check`.
- 5 local relative import references resolved; no missing local imports.
- No additional npm dependency, Vite plugin, environment variable or database change was introduced.

## Scope limitations

The full application source and project build configuration were not included. A complete Vite production build, live browser/WebGL rendering, device-specific Android/iOS behavior and Vercel deployment were not verified. The navigation is an obstacle-aware route guide; it does not provide automated character movement or dynamic obstacle avoidance for moving objects.
