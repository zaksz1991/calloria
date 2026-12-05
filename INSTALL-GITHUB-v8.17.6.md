# Install CALLORIA v8.17.6 — Mobile Navigation

## Files supplied

- Replace `index.html` with the included complete replacement. It retains the current page structure, updates the in-app release label and adds the new navigation module after `/js/main.js`.
- Replace the root `README.md` and `PRODUCT-ROADMAP.md` with the included up-to-date documentation.
- Insert the contents of `CHANGELOG-ENTRY-v8.17.6.md` at the very top of the existing root `CHANGELOG.md`, before its current first heading; do not delete the earlier release history.
- Add `calloria-mobile-navigation-v8176.css` to the repository root.
- Add `js/calloria-mobile-navigation-v8176.js`.
- Add `js/calloria-mobile-navigation-core-v8176.mjs`.
- Add `tests/calloria-mobile-navigation-v8176.test.mjs`.
- Keep the supplied change log entry, verification report, source review and installation guide for release traceability.

This is a focused overlay, not a full replacement for the CALLORIA project. Preserve every other existing file and folder, especially `public/assets/`, all GLB models, `build/`, `supabase/`, `.github/`, package files, environment configuration and existing application modules.

## GUI installation

1. Back up the current CALLORIA project folder.
2. Extract this package using File Explorer.
3. Open the existing CALLORIA working folder in File Explorer.
4. Copy the included `index.html` into the project root and replace the existing file.
5. Copy `calloria-mobile-navigation-v8176.css` into the project root.
6. Copy the two included JavaScript modules into the existing `js` folder.
7. Copy the new test into the existing `tests` folder.
8. Replace the root `README.md` and `PRODUCT-ROADMAP.md` with the included documentation.
9. Open the existing root `CHANGELOG.md` and insert the content of `CHANGELOG-ENTRY-v8.17.6.md` before the existing first heading. Preserve all older entries.
10. Do not remove, rename or overwrite any other project file or asset.
11. In GitHub Desktop, inspect the changed-file list and review the full diff, especially `index.html` and both documentation replacements.
12. Commit only after reviewing the diff. The recommended commit message is `CALLORIA v8.17.6 — simplify mobile navigation and refresh release docs`.

## Required checks before release

- Confirm the existing Node 22 project runtime is used.
- Run the focused mobile navigation test included in this package.
- Run the repository's normal `npm run check`, `npm test` and `npm run build` gates.
- Confirm the production build still contains the existing 3D models and multi-page app outputs.
- Test at 320px, 360px, 390px, 430px, 768px, 1024px and desktop widths.
- Verify all 17 destinations are reachable; test More open/close, Escape, focus order, disabled state, active state, count badges and Customer Care.
- Confirm the dock is absent during launch, immersive gameplay and recruitment assessment.
- Confirm desktop sidebar, assessment flows, 3D controls and all existing app workflows remain unchanged.
- Confirm a successful Vercel production deployment before treating the release as live.

## Configuration impact

- No new npm dependency.
- No Supabase migration.
- No environment variable or secret.
- No new third-party service.
- No change to the existing 3D asset catalogue.
