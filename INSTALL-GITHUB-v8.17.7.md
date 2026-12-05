# Installation — CALLORIA v8.17.7 Mobile Assessment Flow

**Target:** existing CALLORIA application, branch `main`  
**Release:** v8.17.7  
**Change type:** additive overlay plus one complete `index.html` replacement

## 1. Preserve the existing project

1. Back up the existing project folder.
2. Keep the hidden `.git` folder.
3. Keep the existing `public/assets/` directory and all GLB models.
4. Keep environment files, Vercel settings, Supabase configuration, migrations and secrets unchanged.
5. Do not delete or replace any application file that is not listed in the package.

## 2. Copy the release files

Extract the package. Open the extracted `CALLORIA-v8.17.7-Mobile-Assessment-Flow` folder and copy its contents into the existing CALLORIA project root.

Replace the existing `index.html` with the included `index.html`.

Add these new files at the matching paths:

- `calloria-assessment-mobile-v8177.css`
- `js/calloria-assessment-mobile-v8177.js`
- `js/calloria-assessment-mobile-core-v8177.mjs`
- `tests/calloria-assessment-mobile-v8177.test.mjs`
- Release documentation files in the project root, including `README-v8.17.7.md`.

Do not replace the existing `js/main.js`, `styles.css`, package manifest, Vite configuration, 3D modules, database files or assets.

## 3. Review the changed files

Expected application changes:

- `calloria-mobile-navigation-v8176.css`, `js/calloria-mobile-navigation-v8176.js` and `js/calloria-mobile-navigation-core-v8176.mjs` — retained v8.17.6 mobile navigation runtime.

- `index.html` — updated to v8.17.7 and loads the new scoped CSS/runtime.
- `calloria-assessment-mobile-v8177.css` — new responsive assessment styles.
- `js/calloria-assessment-mobile-v8177.js` — new DOM adapter.
- `js/calloria-assessment-mobile-core-v8177.mjs` — new pure helper module.
- `tests/calloria-assessment-mobile-v8177.test.mjs` — new focused regression test.

The v8.17.6 navigation module and its focused test are included so this package can be applied cumulatively from the v8.17.6 baseline. The carried-forward navigation test updates its release-label assertion to v8.17.7. The remaining new files are release documentation and test records. No existing business-logic file is replaced.

## 4. Verify in the existing project

Use the existing project scripts and Node.js 22.x:

- `npm run check`
- `npm test`
- `npm run build`

Do not bypass the existing preflight, integration, navigation or post-build asset checks.

## 5. Phone acceptance checks

After a successful deployment, test on actual Android and iPhone browsers:

1. Start a new guest profile and open the recruitment/aptitude assessment.
2. Confirm the assessment mode does not show the normal bottom navigation over the assessment.
3. Confirm every answer is visible as a full-width choice; no choice overlaps another or extends beyond the screen.
4. Select each answer type used by the assessment and confirm selected state is visible.
5. Scroll a long question and confirm Back and Next/Continue remain reachable without covering the answer text.
6. Advance, go back, change an answer and advance again; confirm the existing answer state is preserved.
7. Complete the assessment and confirm scoring, pass/fail result and recruitment progression are unchanged.
8. Repeat at 320px, 360px, 390px and 430px viewport widths, tablet width, and short landscape orientation.
9. Check keyboard focus, screen-reader labels, browser zoom and reduced-motion preference.
10. Recheck desktop assessment layout and normal operations navigation.

## 6. Deployment boundary

The focused tests in this package passed in the preparation workspace. This package has not been merged into the live project, and no production deployment is claimed. Treat it as deployed only after the existing CI gates and Vercel production deployment succeed and the acceptance checks pass.
