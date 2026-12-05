# CALLORIA v8.18.9 — GUI Installation

**Release:** Mobile Gameplay HUD and Viewport  
**Target project:** existing CALLORIA application  
**Release package:** `CALLORIA-v8.18.9-Mobile-Gameplay-HUD.zip`

## Files added

- `calloria-gameplay-mobile-v8189.css`
- `js/calloria-gameplay-mobile-core-v8189.mjs`
- `js/calloria-gameplay-mobile-v8189.js`
- `tests/calloria-gameplay-mobile-v8189.test.mjs`
- `CHANGELOG-v8.18.9.md`
- `README.md`
- `INSTALL-GITHUB-v8.18.9.md`
- `VERIFICATION-v8.18.9.md`
- `TEST-RESULTS-v8.18.9.txt`
- `PACKAGE-MANIFEST.txt`

## File replaced

- `index.html`

## Install using File Explorer and GitHub Desktop

1. Back up the current CALLORIA project folder.
2. Extract the release ZIP.
3. Copy the extracted package contents into the existing project root, merging folders and replacing the included `index.html`.
4. Keep the existing hidden `.git` folder, `public/assets/` and GLB models, all server/API modules, Supabase configuration, environment files, Vercel configuration and any unlisted source files.
5. Confirm the two new runtime files are in `js/`, the new stylesheet is in the project root, and the regression test is in `tests/`.
6. Review the changed-file list before committing. Do not delete unlisted project files.
7. Commit as `CALLORIA v8.18.9 — mobile gameplay HUD and viewport` and push to the existing production branch only after review.

## No backend changes

- No Supabase migration.
- No Edge Function change.
- No new API, provider, environment variable or secret.
- No Vercel build-setting change.
- No npm dependency change.

## Acceptance checks after merge

1. Open CALLORIA on a phone and enter the immersive workplace.
2. Confirm the top HUD respects the device's top safe area and the EXIT GAME control remains reachable.
3. Confirm joystick, RUN and USE controls remain visible and large enough in portrait orientation.
4. Rotate to landscape. Confirm the controls become more compact but remain visible.
5. Open an interactive workstation. Confirm the station panel scrolls independently and does not cover the touch-control dock.
6. Expand/collapse browser chrome or rotate the device. Confirm the scene/HUD uses the current visible viewport rather than the stale initial height.
7. Re-test desktop keyboard movement and the existing touch input behaviour; this release does not replace either input system.
8. Confirm the recruitment and assessment workflows still open normally.

## Verification boundary

The included 15 focused regression tests, JavaScript syntax checks, static import checks, HTML duplicate-ID check, CSS structural check and ZIP integrity check are source-level checks. They are not a full `npm test`, Vite production build, WebGL browser playtest, physical-device test or proof of a successful Vercel deployment. Confirm those separately before treating the release as production-verified.
