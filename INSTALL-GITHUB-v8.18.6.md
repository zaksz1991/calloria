# CALLORIA v8.18.6 — Installation

## Package type

Cumulative mobile navigation / accessibility source overlay based on the v8.18.5 package. This is not the full CALLORIA application.

## Files to replace

- `index.html`
- `js/calloria-mobile-navigation-v8176.js`
- `tests/calloria-accessibility-v8178.test.mjs`
- `tests/calloria-assessment-focus-v8183.test.mjs`
- `tests/calloria-assessment-interaction-v8182.test.mjs`
- `tests/calloria-assessment-mobile-v8177.test.mjs`
- `tests/calloria-assessment-viewport-v8181.test.mjs`
- `tests/calloria-mobile-navigation-search-v8184.test.mjs`
- `tests/calloria-navigation-resilience-v8185.test.mjs`

The cumulative test files are refreshed to assert the v8.18.6 release marker and preserve all earlier regression coverage.

## Files to add

- `calloria-navigation-search-state-v8186.css`
- `js/calloria-navigation-search-state-core-v8186.mjs`
- `tests/calloria-navigation-search-state-v8186.test.mjs`
- `CHANGELOG-v8.18.6.md`
- `README.md`
- `SOURCE-REVIEW.md`
- `VERIFICATION-v8.18.6.md`
- `TEST-RESULTS-v8.18.6.txt`
- `PACKAGE-MANIFEST.txt`

## GUI merge

1. Keep the existing CALLORIA project and make a backup of its current folder.
2. Extract this ZIP in File Explorer.
3. Merge the package contents into the existing project root, replacing only the files listed above and adding the new files.
4. Preserve `.git`, `public/assets/`, GLB models, full application runtime, `package.json`, lockfile, Vite configuration, Supabase configuration, local environment files, credentials and deployment settings.
5. Confirm the root `index.html` displays `CALLORIA · RELEASE v8.18.6`.
6. Review the changed-file list before committing and pushing through the existing project workflow.

## Acceptance checks

1. Open CALLORIA at a phone viewport and open **More**.
2. Search for a known destination such as `promise`; confirm the matching destination remains visible.
3. Search for a term that matches no destination, such as `payroll export`; confirm the message `No workspaces match your search.` appears instead of a blank results area.
4. Confirm the live result-count announcement still reports that no destinations match.
5. Clear the search and confirm all permitted secondary destinations return.
6. In a controlled test, focus a More destination and apply a live inventory/filter update that hides it; confirm focus moves to the search field rather than disappearing.
7. Confirm the five-item dock, all 17 existing route IDs, desktop sidebar and current access states remain intact.

## Environment and data

No dependency, API, database migration, Supabase Edge Function, environment variable, credential, 3D asset or telephony integration is required. Full project build and live deployment must be confirmed by the existing production pipeline after merge.
