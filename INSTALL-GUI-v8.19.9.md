# CALLORIA v8.19.9 — GUI Installation

## Package type

Cumulative focused source overlay. This is not a complete application replacement. It contains a replacement `js/production-world.js`, all four helper modules it imports and the cumulative focused tests.

## Protect the current source first

The runtime in this package is based on the exact v8.19.8 overlay source.

**Expected v8.19.8 base SHA-256 for `js/production-world.js`:**

`5c46783bd18755e6950dc8cf50494ac37a4e88945a60305f769be5d9d43ecd7a`

Compare the existing project file with this checksum before replacing it. If it differs, do not overwrite it blindly; it may contain later edits that need to be reconciled with the route-planning changes.

## Files in this package

| Package file | Project destination | Action |
|---|---|---|
| `js/production-world.js` | `js/production-world.js` | Replace after source/checksum comparison |
| `js/calloria-pointer-ownership-core-v8196.mjs` | same path | Add if absent; preserve matching existing copy |
| `js/calloria-player-collision-core-v8197.mjs` | same path | Add if absent; preserve matching existing copy |
| `js/calloria-wayfinding-core-v8198.mjs` | same path | Add if absent; preserve matching existing copy |
| `js/calloria-route-planning-core-v8199.mjs` | same path | Add |
| `tests/calloria-native-touch-ownership-v8196.test.mjs` | same path | Add if absent |
| `tests/calloria-player-collision-v8197.test.mjs` | same path | Add if absent |
| `tests/calloria-station-wayfinding-v8198.test.mjs` | same path | Replace with included updated assertion |
| `tests/calloria-obstacle-route-planning-v8199.test.mjs` | same path | Add |
| `docs/CHANGELOG-v8.19.9.md` | same path | Add |
| `README.md`, `SOURCE-REVIEW-v8.19.9.md`, `VERIFICATION-v8.19.9.md`, `TEST-RESULTS-v8.19.9.txt` | project root | Add / update release records |

## Install using File Explorer

1. Extract the ZIP package.
2. Open the existing CALLORIA project folder.
3. Compare the current `js/production-world.js` against the v8.19.8 base checksum above. Reconcile changes first if it does not match.
4. Copy the listed package contents into matching project paths. Merge folders; do not add an extra wrapper folder inside the project.
5. Keep `.git`, `public/assets/`, GLB models, `.env` files, Supabase configuration, Vite configuration, package files and unrelated application source.
6. Review the changed-file list before committing.

No Vite plugin registration, npm dependency, environment variable, Supabase migration or Edge Function deployment is introduced.

## Runtime acceptance checks

1. Enter the 3D workplace from the reception spawn.
2. Pick a workstation on the opposite side of the central floor. The arrow should guide the next route segment, not point through the desks.
3. Follow each indicated turn. The remaining route distance should decrease as the player advances.
4. Verify the beacon is located at the clear standing position behind the target station's chair.
5. Repeat for workstations across all three rows and four columns.
6. Enter interaction range and use the existing E key or INTERACT control. Workstation access must not become automatic.
7. Verify the route HUD does not intercept camera, joystick or sprint touch input.
8. Exit immersive mode and confirm the navigation HUD and beacon disappear.
