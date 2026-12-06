# CALLORIA v8.19.4 — installation instructions

**Release:** Multi-Touch Look Control  
**Target:** Existing CALLORIA project, branch `main`  
**Base:** Cumulative source overlay through v8.19.3

## Files added

- `build/calloria-gameplay-pointer-ownership-plugin-v8194.js`
- `js/calloria-gameplay-pointer-core-v8194.mjs`
- `tests/calloria-gameplay-pointer-ownership-v8194.test.mjs`
- `tests/fixtures/production-world-v8193.js` (source fixture for regression tests)
- Release documentation and test reports

## Files updated

- `index.html` — displayed release label only, v8.19.3 → v8.19.4
- The archive also carries forward the cumulative v8.17.6–v8.19.3 mobile navigation, assessment, accessibility and gameplay source overlays.

## Apply the source overlay

1. Back up the current CALLORIA project folder.
2. Extract this ZIP.
3. Merge the included folders into the existing CALLORIA project root.
4. Allow the single `index.html` release-label update and the new v8.19.4 files to be added. Preserve the existing `.git` directory, local environment files, `public/assets/`, GLB models, Supabase configuration and all unrelated project files.
5. Open `VITE-CONFIG-REGISTRATION-v8.19.4.md` and add the new plugin import and registration exactly after `calloriaGameplayTouchLookPlugin()` in the existing Vite plugin list. Keep the existing v8.19.3 registration and every other plugin.
6. Review the changed-file list. No database migration, new secret, provider account, environment variable or npm dependency is required.
7. Run the focused test file and the existing cumulative overlay tests through the project's normal test command. Confirm the build does not report a v8.19.4 source-anchor refusal.
8. Commit with `CALLORIA v8.19.4 — multi-touch look ownership` and push through the existing release process.
9. Treat the upgrade as deployed only after Vercel reports a successful production build and deployment.

## Mobile acceptance checks

1. Enter the 3D workplace on a touch device.
2. Hold the movement joystick with one finger and drag the open 3D scene with another. Confirm movement and camera look operate simultaneously.
3. Repeat in BUTTON MOVE mode: hold a direction button while dragging the scene with a second finger.
4. Start a scene drag, touch another location on the scene, then release the second finger. Confirm the camera-look gesture remains controlled by the first finger.
5. Release the owner finger while the second finger remains down. Confirm camera look stops and does not jump to the second finger.
6. Repeat with pointer cancellation, app switching, browser tab hiding and returning from immersive mode. Confirm no stuck drag remains.
7. Confirm desktop mouse drag and pointer lock continue to work, and verify the v8.19.3 sensitivity presets still change touch look speed.

## Verification boundary

This is a cumulative **source overlay**, not a complete repository snapshot. Focused source tests and syntax checks do not prove mobile browser behaviour. The full repository test/build, live Vite transform in the current project configuration, Android/iOS device testing, WebGL gameplay and Vercel deployment must still be checked after the files are merged.
