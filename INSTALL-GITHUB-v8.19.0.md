# CALLORIA v8.19.0 — GUI Installation

**Release:** Gameplay HUD Layout Recovery  
**Package:** `CALLORIA-v8.19.0-Gameplay-HUD-Layout-Recovery.zip`

## Files added

- `calloria-gameplay-layout-recovery-v8190.css`
- `js/calloria-gameplay-layout-recovery-core-v8190.mjs`
- `js/calloria-gameplay-layout-recovery-v8190.js`
- `tests/calloria-gameplay-layout-recovery-v8190.test.mjs`
- `CHANGELOG-v8.19.0.md`
- `README.md`
- `INSTALL-GITHUB-v8.19.0.md`
- `VERIFICATION-v8.19.0.md`
- `TEST-RESULTS-v8.19.0.txt`
- `TEST-RESULTS-CUMULATIVE-v8.19.0.txt`
- `SYNTAX-RESULTS-v8.19.0.txt`
- `STATIC-RESULTS-v8.19.0.txt`
- `PACKAGE-MANIFEST.txt`

## File replaced

- `index.html` (adds the v8.19.0 stylesheet/runtime references and release label; retains previous application entry points)
- Existing overlay regression tests have their expected visible release marker advanced to v8.19.0.

## Install through File Explorer and GitHub Desktop

1. Back up the current CALLORIA project folder.
2. Extract the ZIP.
3. Copy the extracted contents into the existing project root, merge the folders and replace the included matching files.
4. Keep the hidden `.git` directory, `public/assets/`, all GLB models, server/API modules, configuration, secrets and every unlisted source file.
5. Confirm the new stylesheet is at the project root and the two new JavaScript modules are inside `js/`.
6. Review the changed-file list. Do not delete unlisted project files.
7. Commit as `CALLORIA v8.19.0 — gameplay HUD layout recovery` and push to the existing production branch after reviewing the changes.

## No backend changes

- No Supabase migration or Edge Function change.
- No API, provider, environment variable or secret change.
- No npm dependency or Vercel build-setting change.
- No game engine, scene, controls or operational business-logic replacement.

## Acceptance checks after merge

1. Enter the immersive workplace on a touch device and confirm the control dock appears.
2. Open a workstation and confirm its panel remains scrollable above the dock.
3. Close the workstation panel and confirm its height reservation returns to `0px`.
4. Hide the touch-controls container during an exit/transition state and confirm station hints/panels can use the released screen area.
5. Restore the controls and confirm the measured dock gap returns without reloading.
6. Background and restore the browser tab; confirm the measurements resynchronise.
7. Rotate the device and repeat in portrait and landscape.
8. Confirm joystick, RUN, USE, desktop keyboard controls and assessment flows still work.

## Verification boundary

The included Node regression suite and static checks are source-level validation. They are not a complete application Vite production build, WebGL rendering test, physical-device test or proof of successful deployment. Full application build and device acceptance remain required before declaring this release production-verified.
