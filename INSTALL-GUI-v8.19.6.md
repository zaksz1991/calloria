# CALLORIA v8.19.6 — Native Touch Ownership

## Package scope

This is a focused source overlay, not a complete CALLORIA repository. It replaces one runtime module and adds its small pointer-state helper and regression tests. It does not replace the rest of the application.

## Files

| Package file | Destination | Action |
|---|---|---|
| `js/production-world.js` | `js/production-world.js` | Replace |
| `js/calloria-pointer-ownership-core-v8196.mjs` | `js/calloria-pointer-ownership-core-v8196.mjs` | Add |
| `tests/calloria-native-touch-ownership-v8196.test.mjs` | same path | Add |
| `docs/CHANGELOG-v8.19.6.md` | same path | Add |
| `VERIFICATION-v8.19.6.md` | repository root | Add |

## Install with File Explorer

1. Extract the ZIP.
2. Open the existing CALLORIA project folder.
3. Copy the listed files into the matching project locations, allowing only `js/production-world.js` to be replaced.
4. Keep `.git`, `public/assets/` and its GLB models, `.env` files, Supabase configuration, package files, and all unrelated project files unchanged.
5. Review the changed-file list before committing the source change.

No Vite plugin registration, package dependency, environment variable, Supabase migration, or Edge Function deployment is introduced by this release. The runtime module imports the new helper through a relative path.

## Source compatibility check

The replacement was prepared against the available `production-world.js` source snapshot (74,641 bytes; SHA-256 `9e67aa9191fa070f72a523d525e6c977eed6b53f250ce3907a9d58ebdb94ed97`). The replacement file is 77,072 bytes.

Before overwriting, compare the existing `js/production-world.js` with that source snapshot if it has received other changes since the snapshot was supplied. This package does not include the full repository and cannot preserve unrelated edits that exist only in a newer local copy of that module.

## Acceptance checks after installation

On an actual phone or tablet, enter the 3D floor and test:

- Hold one finger on the movement joystick and a second on sprint. Both should remain independently active.
- Touch the joystick with another finger while the first finger owns it. The second finger must not steal movement control.
- Release a non-owning finger. Movement and sprint must continue while their original owners remain down.
- Drag the camera while operating movement controls with another finger.
- Switch apps, hide the browser tab, rotate the device, and exit/re-enter immersive mode. No movement, sprint, or camera drag should remain stuck.

Desktop mouse drag and pointer-lock look should remain available.
