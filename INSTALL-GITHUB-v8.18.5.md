# CALLORIA v8.18.5 — Installation

## Package type

Cumulative mobile/accessibility source overlay based on the v8.18.4 package. This is not the complete CALLORIA application or a replacement for its full project folder.

## Files to replace

- `index.html`
- `js/calloria-mobile-navigation-v8176.js`
- `tests/calloria-accessibility-v8178.test.mjs`
- `tests/calloria-assessment-focus-v8183.test.mjs`
- `tests/calloria-assessment-interaction-v8182.test.mjs`
- `tests/calloria-assessment-mobile-v8177.test.mjs`
- `tests/calloria-assessment-viewport-v8181.test.mjs`
- `tests/calloria-mobile-navigation-search-v8184.test.mjs`

The existing v8.18.4 test files are refreshed to assert the v8.18.5 release marker. Previous runtime modules and styles are retained.

## Files to add

- `calloria-navigation-resilience-v8185.css`
- `js/calloria-navigation-inventory-core-v8185.mjs`
- `tests/calloria-navigation-resilience-v8185.test.mjs`
- `CHANGELOG-v8.18.5.md`
- `README.md`
- `SOURCE-REVIEW.md`
- `VERIFICATION-v8.18.5.md`
- `TEST-RESULTS-v8.18.5.txt`
- `PACKAGE-MANIFEST.txt`

## GUI merge instructions

1. Back up the current CALLORIA project folder.
2. Extract the ZIP using File Explorer.
3. Copy the extracted package contents into the existing CALLORIA project root, merging the `js` and `tests` folders.
4. Replace only the files listed above. Do not remove unlisted files.
5. Preserve `.git`, `public/assets/`, all GLB models, the full application runtime, `package.json`, `package-lock.json`, Vite configuration, Supabase configuration, local environment files, secrets and Vercel settings.
6. Check the changed-file list. Confirm the root `index.html` displays `CALLORIA · RELEASE v8.18.5`.
7. Review the changes before committing and pushing through the existing project workflow.

## Acceptance checks

1. Open CALLORIA at a phone viewport and enter the operations workspace.
2. Open **More** and confirm the current 12 secondary destinations appear in their existing groups.
3. Search for `promise`, then clear the search. Confirm filtering still works.
4. In a controlled test, add a new `.nav-item[data-view]` button to the desktop sidebar. Confirm its mobile destination appears without a reload and is placed under the existing group or **Other**.
5. Remove that test destination. Confirm its mobile clone disappears.
6. Set a destination's `hidden` or `aria-hidden="true"` state. Confirm it is removed from the mobile copy. Restore visibility and confirm it returns.
7. Toggle `disabled` and `aria-disabled`. Confirm the corresponding mobile item becomes disabled and enabled with the source item.
8. Change a destination's visible text or `aria-label`. Confirm the mobile dock / More copy updates and search uses the new label.
9. Keep a destination focused inside More while adding another route. Confirm focus returns to the same destination if it remains available; otherwise it moves to the search input.
10. Confirm the existing 17 destinations, desktop sidebar, route switching, access rules and game/assessment suppression remain intact.

## Environment and data

No new dependency, server endpoint, database migration, Supabase Edge Function, environment variable, credential, telephony integration or 3D asset is required. The full application build and live deployment must be confirmed by the existing release pipeline after merge.
