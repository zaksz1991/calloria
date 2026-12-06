# CALLORIA v8.19.8 — GUI installation

## Package type

Cumulative focused source overlay. It is not a full app replacement. The package includes a replacement `js/production-world.js` and all three local helper modules that this runtime imports.

## Source safety check

The runtime in this package is based on the available v8.19.7 source overlay. Before replacing your current `js/production-world.js`, compare its SHA-256 with the v8.19.7 base checksum below:

`e49c0c519f45de622cf672619a1b83c6334bfec7a5613a20e072cc12dcd30de2`

If the current file does not match, do not overwrite it blindly. It may contain newer changes; reconcile the wayfinding additions with that file first.

## Files

| Package file | Project destination | Action |
|---|---|---|
| `js/production-world.js` | `js/production-world.js` | Replace only after checksum/source comparison |
| `js/calloria-pointer-ownership-core-v8196.mjs` | same path | Add if absent; preserve if already present |
| `js/calloria-player-collision-core-v8197.mjs` | same path | Add if absent; preserve if already present |
| `js/calloria-wayfinding-core-v8198.mjs` | same path | Add |
| `tests/calloria-native-touch-ownership-v8196.test.mjs` | same path | Add if absent |
| `tests/calloria-player-collision-v8197.test.mjs` | same path | Add if absent |
| `tests/calloria-station-wayfinding-v8198.test.mjs` | same path | Add |
| `docs/CHANGELOG-v8.19.8.md` | same path | Add |
| `README.md`, `SOURCE-REVIEW-v8.19.8.md`, `VERIFICATION-v8.19.8.md` | project root | Add |

## Install using File Explorer

1. Extract the ZIP package.
2. Open the existing CALLORIA project folder.
3. Compare the current `js/production-world.js` with the base checksum above. Reconcile first if it differs.
4. Copy the listed files into matching project paths. Merge folders; do not copy an extra outer package folder into the project root.
5. Keep existing `.git`, `public/assets/`, GLB models, `.env` files, Supabase configuration, package files, Vite configuration and unrelated source files. This package does not replace them.
6. Review the changed-file list before committing the upgrade.

No Vite plugin registration, npm dependency, environment variable, Supabase migration or Edge Function deployment is introduced.

## Acceptance checks

1. Enter immersive 3D gameplay. The nearest-workstation HUD should appear.
2. Rotate the camera. The arrow should remain aligned with the target relative to the player's current facing direction.
3. Move around the floor. The target label and distance should update as the nearest station changes.
4. Approach a workstation. The HUD should change to `WORKSTATION IN RANGE` and show `PRESS E / INTERACT`.
5. Use `E` or the existing INTERACT button. The original station callback should still open the workstation flow.
6. Verify the floor beacon is at the clear approach point, not inside the desk/chair collision footprint.
7. Verify the HUD does not block camera drag, joystick or sprint input on a phone.
8. Exit immersive mode. The HUD and beacon should disappear.
