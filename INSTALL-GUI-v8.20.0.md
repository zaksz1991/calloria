# CALLORIA v8.20.0 — GUI Installation

## Package type

Cumulative source overlay based on the supplied v8.19.9 source package. It is not a complete application replacement.

## Install

1. Download and extract `CALLORIA-v8.20.0-Visible-Route-Trail.zip`.
2. Open the existing CALLORIA project folder in File Explorer.
3. Copy the contents inside the extracted `CALLORIA-v8.20.0-Visible-Route-Trail` folder into the existing project root, preserving the `js`, `tests` and `docs` folder structure.
4. Allow the matching `js/production-world.js` file to be replaced. Add the new `js/calloria-route-trail-core-v8200.mjs` file and the new test file.
5. Keep the existing `.git` directory, `public/assets` and GLB models, environment files, project settings and all other files not included in this overlay.
6. Review the changed files before committing. No Vite plugin registration is needed for v8.20.0.

## Files changed or added

- Replace `js/production-world.js`.
- Add `js/calloria-route-trail-core-v8200.mjs`.
- Add `tests/calloria-visible-route-trail-v8200.test.mjs`.
- Carry forward the v8.19.6–v8.19.9 support files and tests from the cumulative package.
- Add the `docs/CHANGELOG-v8.20.0.md` release note.

## Acceptance checks after integration

1. Open the 3D workplace and enter immersive mode.
2. Confirm the route HUD appears when a workstation is selected as the nearest target.
3. Confirm a teal floor ribbon follows the A* path around furniture and partitions.
4. Move along the route and reach a turn. Confirm the remaining route shortens as the next waypoint advances.
5. Approach the workstation until interaction is available. Confirm the floor ribbon disappears and the existing E / INTERACT control remains available.
6. Exit immersive mode. Confirm the trail is hidden and movement controls still work.
7. Test on a physical touch device and a desktop browser after the full app build succeeds.

## Configuration and data

No new environment variables, secrets, database migrations, Supabase functions or third-party service credentials are required.
