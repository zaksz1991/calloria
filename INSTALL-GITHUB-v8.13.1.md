# Installation — FLOORSHIFT 3D / CALLORIA v8.13.1

**Purpose:** Fix the v8.13 shift-ledger module reference that caused the Vercel post-build artifact audit to fail.

**Baseline:** Public repository commit `659c498` (`8.13`), identified in the supplied Vercel build log.

**Repository:** `zaksz1991/calloria`  
**Branch:** `main`  
**Production site:** `https://calloria.vercel.app`

## Package type

This is a narrowly scoped updated-files overlay, not a full repository archive. The complete current project source was not supplied as a downloadable repository snapshot. Do not use this ZIP to replace the whole repository.

## Files

- Replace `index.html` with the included full file.
- Add `tests/shift-performance-ledger-entry-v8131.test.mjs`.
- Keep the existing `build/calloria-shift-performance-ledger-v813.mjs`, `js/shift-performance-ledger-v813.mjs`, `js/shift-performance-ledger-engine-v813.js`, `styles/shift-performance-ledger-v813.css` and all other project files.

Do not delete or replace `.git`, `public/assets/`, GLB models, other JS/CSS modules, Supabase configuration, local environment files, `vite.config.js` or Vercel configuration.

## GUI installation

1. Back up the current local repository folder.
2. Open the existing repository in GitHub Desktop and choose **Repository → Show in Explorer**.
3. Extract this ZIP to a separate folder.
4. Replace only the root `index.html` and add the new test file under the existing `tests` folder.
5. Return to GitHub Desktop and inspect the changed-file list. It should show one replacement and one addition, plus these release notes if copied into the repository.
6. Confirm the new HTML script entry is present exactly once and appears immediately before the existing `/js/main.js` module entry.
7. Commit with `CALLORIA v8.13.1 — fix Vite shift ledger entry` and push to `main` only after reviewing the diff.

## Required verification after merge

Run the existing repository scripts through the normal GitHub/Vercel workflow:

1. `npm run check`
2. `npm test`
3. `npm run build`
4. `npm run verify:build-artifacts`

Expected result: Vite processes `/js/shift-performance-ledger-v813.mjs` as a source HTML module entry and emits its bundled asset under `dist/assets/`. The post-build artifact audit should no longer look for a raw `dist/js/shift-performance-ledger-v813.mjs` file.

Treat the fix as successful only when the actual Vercel build completes `postbuild` and reports a successful production deployment. This package has not been pushed or deployed by this preparation.
