# FLOORSHIFT 3D / CALLORIA v8.14.1 — GUI Installation

**Repository:** `zaksz1991/calloria`  
**Branch:** `main`  
**Production site:** `https://calloria.vercel.app`  
**Package type:** Targeted integration package with a complete replacement `vite.config.js`. It is not a complete repository snapshot.

## Why this release is required

The public `main` branch contains these v8.14 assets:

- `build/calloria-mobile-first-rebuild-v814.mjs`
- `public/calloria-mobile-first-v814.css`
- `public/calloria-mobile-first-v814.js`

However, the Vite configuration did not import or register the mobile plugin. The files therefore existed without a reliable build integration point. v8.14.1 activates that existing shared layer across the 20 configured HTML application entries.

## Files in this package

- `vite.config.js` — complete replacement matching the inspected current `main` configuration, with the mobile plugin imported and registered after the production integration gate.
- `build/calloria-mobile-first-rebuild-v814.mjs` — complete replacement; retains HTML injection and adds a configuration-time activation gate.
- `public/calloria-mobile-first-v814.css` — included v8.14 shared responsive stylesheet.
- `public/calloria-mobile-first-v814.js` — included v8.14 mobile navigation, table safety and overflow-audit runtime.
- `tests/calloria-mobile-first-integration-v8141.test.mjs` — seven focused tests; the repository's `tests/*.test.mjs` pattern includes this file.
- `docs/MOBILE-ACTIVATION-ACCEPTANCE-v8141.md` — required route/device acceptance matrix.

## Install using GitHub Desktop and File Explorer

1. Back up the current local `calloria` repository folder.
2. Open `zaksz1991/calloria` in GitHub Desktop and choose **Repository → Show in Explorer**.
3. Copy the package contents into the repository root, preserving their directory structure.
4. Replace `vite.config.js` with the included complete file. This version is based on the inspected public `main` configuration; compare it with your local file first and preserve any newer local changes not represented in the inspected branch.
5. Replace `build/calloria-mobile-first-rebuild-v814.mjs` and the two matching files in `public/` with the included copies.
6. Add `tests/calloria-mobile-first-integration-v8141.test.mjs` and the documentation files.
7. Keep the hidden `.git` folder, `public/assets/`, all GLB binaries, Supabase files, Vercel settings, environment files and every unlisted project file.
8. Review the GitHub Desktop changed-file list. Confirm it shows only the intended Vite config, mobile plugin, two mobile assets, test and documentation files.
9. Commit with message: `CALLORIA v8.14.1 — activate mobile-first layer across app routes`.
10. Push to `main`. Do not call it deployed until Vercel reports a successful production deployment.

## Required build evidence

The Vite configuration-time guard must print:

`[calloria-mobile-first-rebuild-v814] Mobile CSS/runtime activated for 20 HTML entries.`

The build must then complete the existing production integration gate and post-build artifact audit. A successful compile alone is insufficient if the post-build audit fails.

## Browser acceptance

After a successful preview deployment:

1. Open every page listed in `docs/MOBILE-ACTIVATION-ACCEPTANCE-v8141.md` at 320, 360, 390 and 430 CSS-pixel widths.
2. Repeat in portrait and landscape, then tablet portrait/landscape.
3. In the console, inspect `window.__CALLORIA_MOBILE_AUDIT__` and record each page's `horizontalOverflow` and `offenders` values.
4. Complete the actual forms, answer selection, Next/Back navigation, queue actions, CRM operations, message composition, supervisor actions and modal dismissal listed in the acceptance matrix.
5. Capture screenshots at 390px portrait and 844px landscape for every route. Also test on a physical Android phone and iPhone, or a documented device lab.

## Verification boundary

The package's seven focused tests and syntax checks pass in the isolated package workspace. The complete repository test suite, Vite production build, post-build artifact audit, browser screenshots, physical phone testing, GitHub Actions and Vercel deployment have not been run from this workspace. This release activates the existing responsive layer; it does not claim that every screen is now fully responsive.
