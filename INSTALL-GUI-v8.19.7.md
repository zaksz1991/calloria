# CALLORIA v8.19.7 — GUI installation

## Package scope

This is a focused source overlay, not a complete CALLORIA application or repository replacement. It updates the 3D player collision behavior and adds one helper and one regression test file.

## Files

| Package file | Destination | Action |
|---|---|---|
| `js/production-world.js` | `js/production-world.js` | Replace |
| `js/calloria-pointer-ownership-core-v8196.mjs` | same path | Keep/add if absent; unchanged dependency carried forward |
| `js/calloria-player-collision-core-v8197.mjs` | same path | Add |
| `tests/calloria-player-collision-v8197.test.mjs` | same path | Add |
| `docs/CHANGELOG-v8.19.7.md` | same path | Add |
| `VERIFICATION-v8.19.7.md` | repository root | Add |

## Install with File Explorer

1. Extract the ZIP.
2. Open the existing CALLORIA project folder.
3. Before replacing `js/production-world.js`, compare its SHA-256 with the source checksum in `SOURCE-REVIEW-v8.19.7.md`. Do not overwrite a newer locally modified runtime without reconciling those changes.
4. Copy the listed files to their matching locations. Replace only `js/production-world.js`; add the new helper, test and changelog. Keep the existing pointer-ownership helper if it is already present.
5. Preserve `.git`, `public/assets/` and all GLB models, `.env` files, Supabase configuration, package files and unrelated project files.
6. Review the changed-file list before committing.

No Vite plugin registration, new npm dependency, environment variable, Supabase migration or Edge Function deployment is introduced.

## Mobile / desktop acceptance checks

- Move toward a workstation. The player should stop at the desk/chair boundary without entering the furniture.
- Approach from the open positive-Z side and confirm the existing INTERACT control becomes available.
- Walk diagonally alongside a desk. The player should slide along its collision edge rather than sticking or passing through it.
- Sprint toward a workstation and verify movement does not tunnel through the desk.
- Walk around the reception counter and room partitions.
- Repeat with keyboard, joystick and joystick-plus-sprint multi-touch controls.
- Confirm mouse camera look, touch camera look and station callbacks still work.

These are manual runtime acceptance checks. The included automated tests do not replace physical Android/iOS or full-project browser testing.
