# CALLORIA v8.18.4 — Installation

## Package type
Cumulative source overlay based on the v8.18.3 mobile/accessibility package. It includes the previously packaged v8.17.6–v8.18.3 support modules and adds searchable mobile navigation. It is not a complete copy of the full CALLORIA application or its assets.

## Files changed or added

Replace:
- `index.html`
- `js/calloria-mobile-navigation-v8176.js`

Add:
- `calloria-mobile-nav-search-v8184.css` at the project root
- `js/calloria-mobile-navigation-search-core-v8184.mjs`
- `tests/calloria-mobile-navigation-search-v8184.test.mjs`
- `CHANGELOG-v8.18.4.md`
- `README.md`
- `SOURCE-REVIEW.md`
- `VERIFICATION-v8.18.4.md`
- `TEST-RESULTS-v8.18.4.txt`
- `PACKAGE-MANIFEST.txt`

The package retains the previous mobile-navigation, assessment and accessibility modules and tests from v8.18.3. Do not remove other application files.

## GUI installation
1. Back up the current CALLORIA project folder.
2. Extract the ZIP in File Explorer.
3. Open the existing CALLORIA project folder.
4. Copy the extracted package contents into the project root, merging folders and replacing only matching files listed above.
5. Preserve `.git`, `public/assets/`, GLB models, environment files, package configuration, lockfile, Vite config, Supabase config and all unrelated application source.
6. Review the changed-file list. Confirm the updated root `index.html` displays `CALLORIA · RELEASE v8.18.4`.
7. Commit the reviewed changes to the existing production branch and allow the existing deployment pipeline to run.

## Acceptance checks
1. Open CALLORIA on a phone width (760px or below) and enter the operations workspace.
2. Open **More**. Confirm all 12 secondary destinations appear under their existing groups.
3. Search `promise`; confirm the Promises destination remains visible and other unmatched rows/groups disappear.
4. Search `customer intelligence`; confirm Customer lab is returned.
5. Search `workforce`; confirm People & systems appears.
6. Search a term with no match; confirm a no-results message appears and no hidden destinations remain tabbable.
7. Clear the search; confirm all 12 destinations return.
8. Press Tab and Shift+Tab around the sheet. Confirm focus remains within visible controls and hidden results are skipped.
9. Press Escape; confirm the sheet closes and focus returns to the More button.
10. Confirm desktop sidebar, route switching, permissions and primary mobile dock are unchanged.

## Environment and data
No dependency, package script, database migration, Supabase Edge Function, environment variable, credential, provider integration or server-side change is required.
