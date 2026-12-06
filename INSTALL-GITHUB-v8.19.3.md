# CALLORIA v8.19.3 — Installation

**Target:** existing `zaksz1991/calloria` project, existing `main` branch and existing Vercel deployment.
**Release type:** cumulative source overlay with a required one-entry Vite plugin registration; not a full repository replacement.

## Files added or updated

- `build/calloria-gameplay-touch-look-plugin-v8193.js` — guarded Vite transform for the existing first-person touch camera controller.
- `js/calloria-gameplay-look-sensitivity-core-v8193.mjs` — preset, gain and device-local persistence model.
- `js/calloria-gameplay-look-sensitivity-v8193.js` — accessible mobile UI control.
- `calloria-gameplay-look-sensitivity-v8193.css` — compact safe-area-friendly control styling.
- `tests/calloria-gameplay-look-sensitivity-v8193.test.mjs` — regression tests.
- `tests/fixtures/production-world-touch-look-v8193.js` — small transform fixture, tests only.
- `index.html` — loads the new stylesheet/runtime and updates the visible release label.
- Existing carried-forward v8.17.6–v8.19.2 overlay files and regression tests are retained.

## Installation

1. Back up the current project folder.
2. Extract this ZIP and merge its contents into the existing CALLORIA project root.
3. Preserve the existing `.git`, `js/main.js`, `js/production-world.js`, `public/assets/`, all GLB files, environment files, existing Vite plugins, Vercel settings and Supabase configuration.
4. Apply the two-line plugin registration from `VITE-CONFIG-REGISTRATION-v8.19.3.md` to the existing `vite.config.js`. Do not replace the file or remove existing plugin registrations.
5. Review the changed-file list. The `tests/fixtures/` file is only a small test fixture; it is not a production asset.
6. Use commit message `CALLORIA v8.19.3 — touch look sensitivity` and push using the existing release workflow.
7. Treat the release as deployed only when the existing Vercel production deployment reports success.

## User-facing acceptance checks

1. Open CALLORIA on a touch device and enter the 3D workplace.
2. In the center of the lower touch dock, verify that a `LOOK · NORMAL` button appears below `DRAG TO LOOK`.
3. Drag the open 3D scene to rotate the camera; note the normal rate.
4. Tap the control once to select `LOOK · FAST`; repeat the same drag and confirm the camera rotates faster.
5. Cycle to `LOOK · SOFT`; repeat the drag and confirm the camera rotates more slowly.
6. Reload the page and confirm the chosen preset remains selected.
7. Confirm the joystick, D-pad, RUN, USE, workstation panel and EXIT controls remain usable.
8. On desktop, confirm mouse-look remains at its original sensitivity and the mobile control is not shown on a non-touch desktop.

## No backend change

No database migration, Edge Function, API, secret, environment variable, provider, npm dependency or Vercel setting is added. The selected preference is stored locally in the browser; no user data is transmitted.

## Verification boundary

Focused unit tests and source-transform checks run against the available Library source snapshot and an isolated anchor fixture. The current project Vite build, actual repository transform match, browser rendering, physical Android/iOS touch behaviour and production deployment are not claimed as passed until verified after the plugin registration.
