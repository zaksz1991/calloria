# FLOORSHIFT 3D / CALLORIA v8.14.4 — GUI installation

**Target repository:** `zaksz1991/calloria`  
**Branch:** `main`  
**Production site:** `https://calloria.vercel.app`  
**Package type:** cumulative targeted overlay, not a full repository replacement.

## Before installing

1. Make a backup copy of the current local repository folder.
2. Keep the hidden `.git` directory and the existing GitHub Desktop repository connection.
3. Preserve `public/assets/`, all GLB files, Supabase folders, environment files, existing HTML pages and all unlisted source files.
4. This overlay assumes the existing v8 workforce/integration plugins in the repository remain present. It carries forward the shared v8.14 mobile stylesheet/runtime and the v8.14.3 cross-page navigation integration.

## Merge using Windows File Explorer and GitHub Desktop

1. Extract `FLOORSHIFT_3D_v8.14.4_Assessment_Mobile_Flow.zip`.
2. Open the existing `zaksz1991/calloria` repository in GitHub Desktop.
3. Select **Repository → Show in Explorer**.
4. Copy the extracted package contents into the repository root. Do not copy an outer wrapper folder.
5. Allow matching files to be replaced. In particular, replace the root `vite.config.js` with the included complete configuration.
6. Add the new assessment plugin and stylesheet:
   - `build/calloria-assessment-mobile-v8144.mjs`
   - `public/calloria-assessment-mobile-v8144.css`
7. Confirm the shared mobile assets remain present:
   - `build/calloria-mobile-first-rebuild-v814.mjs`
   - `public/calloria-mobile-first-v814.css`
   - `public/calloria-mobile-first-v814.js`
8. Add the supplied `tests/`, `docs/`, `evidence/` and verification files. Keep all pre-existing project tests.
9. Review GitHub Desktop's changed-file list. Do not delete files that are not listed in this release.
10. Commit with message `FLOORSHIFT 3D v8.14.4 — recruitment assessment mobile flow` and push to `main` only after reviewing the changes.

## Vite registration contract

The included `vite.config.js` registers plugins in this order:

1. Existing project plugins and workforce plugins.
2. Production integration gate.
3. Shared v8.14 mobile layer.
4. v8.14.4 assessment-only mobile layer.

The assessment plugin fails configuration if the production gate, shared mobile plugin, main `index.html`, or required stylesheet is missing, duplicated or out of order. It injects the assessment stylesheet into `index.html` only; separate Agent Desk, inbox and supervisor HTML entries are not modified by this assessment-only stylesheet.

## Database, environment and services

- No Supabase migration is required.
- No Edge Function deployment is required.
- No new secret or environment variable is required.
- No new npm package is introduced.
- Keep the existing Node 22 / Vercel configuration unchanged.

## Post-merge acceptance

Use a fresh guest/applicant profile or resettable test profile. Do not use a real customer's personal information.

1. Open the recruitment flow on a phone-sized viewport.
2. Confirm the 3D workplace backdrop and desktop sidebar are absent while an applicant is answering questions.
3. Confirm the aptitude heading, question, help text, answer choices and progress indicator are readable.
4. Scroll through all choices. Confirm the last choice can be fully brought above the fixed Continue bar.
5. Select each answer style and confirm the real application still controls Continue enablement; this release changes layout only.
6. Repeat for practical customer-call questions and the customer strip.
7. Open final response review. Confirm all review sections, response text and Edit response actions are readable and scrollable above Submit.
8. Check both assessment outcomes: employment offer and assessment-not-passed / retake.
9. Confirm appointment details wrap without clipping and Accept employment offer remains reachable.
10. Check portrait and landscape at 320, 360, 390 and 430 CSS pixels, plus tablet and desktop.
11. Repeat on a physical Android phone and an iPhone before declaring mobile acceptance.
12. Check the Vercel deployment log. A successful deployment is only established when the actual production deployment reports ready and the deployed application is opened and inspected.

## Verification boundary

The included evidence is from automated Node tests and Chromium layout fixtures based on the current assessment renderer's actual class names and markup structure. The fixtures are not the deployed application pages. The full repository production build, GitHub Actions, Vercel deployment and physical-device tests remain outstanding.
