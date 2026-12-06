# CALLORIA v8.19.5 — installation instructions

**Release:** Touch-Control Pointer Ownership  
**Target:** Existing CALLORIA project  
**Base:** Cumulative mobile source overlay through v8.19.4

## Files added

- `build/calloria-gameplay-touch-control-ownership-plugin-v8195.js`
- `js/calloria-gameplay-touch-control-core-v8195.mjs`
- `tests/calloria-gameplay-touch-control-ownership-v8195.test.mjs`
- `CHANGELOG-ENTRY-v8.19.5.md`
- `VITE-CONFIG-REGISTRATION-v8.19.5.md`
- Focused regression results and source review

## Files updated

- `index.html` — displayed release label only, v8.19.4 → v8.19.5
- The archive carries forward the previous cumulative v8.17.6–v8.19.4 overlay files.

## Apply the overlay

1. Back up the existing CALLORIA project folder.
2. Extract this ZIP and merge its included folders into the existing project root.
3. Preserve the existing `.git` folder, environment files, `public/assets/`, GLB models, Supabase configuration and unrelated project files.
4. Follow `VITE-CONFIG-REGISTRATION-v8.19.5.md`. Add the v8.19.5 import and plugin call after the existing v8.19.4 pointer-ownership plugin. Keep the previous v8.19.3 and v8.19.4 registrations in order.
5. Review the changed-file list. No database migration, new secret, environment variable, provider account or npm dependency is required.
6. Run the focused v8.19.5 tests and the project's cumulative tests. Then run the full production build.
7. Treat the release as deployed only after the production build and deployment succeed.

## Mobile acceptance checks

1. Enter the 3D workplace on a touch device.
2. Hold the joystick with one finger and try to touch the joystick with a second finger. The second finger must not take over the movement direction.
3. Keep the joystick held while pressing RUN with another finger. Both controls must work simultaneously.
4. While RUN is held, tap and release the button with another finger. Sprint must remain active until the owning finger releases or cancels.
5. While moving and looking around, release the camera-look finger. The joystick and RUN controls must continue working independently.
6. Repeat with app switching, browser tab hiding, immersive exit and WebGL context loss. No movement or sprint input should remain stuck.
7. Verify keyboard movement, desktop mouse drag and pointer lock remain unchanged.

## Verification boundary

The package contains focused transformation tests and cumulative overlay regression tests. It does not include the full repository, a Vite production build, physical Android/iOS testing, device-specific browser testing or a verified Vercel deployment.
