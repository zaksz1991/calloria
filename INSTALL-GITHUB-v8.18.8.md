# Install — CALLORIA v8.18.8 Mobile Modal Focus Containment

**Target project:** existing CALLORIA application  
**Release marker:** v8.18.8  
**Package type:** cumulative source overlay, not a full application replacement

## Files added

- `js/calloria-mobile-modal-focus-core-v8188.mjs`
- `tests/calloria-mobile-modal-focus-v8188.test.mjs`
- `CHANGELOG-v8.18.8.md`
- `README.md`
- `INSTALL-GITHUB-v8.18.8.md`
- `VERIFICATION-v8.18.8.md`
- `TEST-RESULTS-v8.18.8.txt`
- `PACKAGE-MANIFEST.txt`

## Files replaced

- `index.html` — retains the existing page structure and runtime references from the v8.18.7 overlay; updates the visible release marker to v8.18.8.
- `js/calloria-mobile-navigation-v8176.js` — adds focus containment and uses the shared focusable-control collector for its Tab loop.
- Existing cumulative regression tests that previously asserted the v8.18.7 release marker now assert v8.18.8. The navigation-search integration assertion now checks the shared focusable-control collector instead of the superseded inline selector.

## GUI installation

1. Make a backup of the current project folder.
2. Extract this package using Windows File Explorer.
3. Copy the extracted package contents into the existing CALLORIA project root. Merge folders and allow only the listed replacement files to be replaced.
4. Keep the project's hidden `.git` directory, existing `.env` files, deployment configuration, Supabase configuration, original application source, and all existing assets.
5. Do not delete any application files that are absent from this overlay. This package does not contain the complete CALLORIA application.
6. Review the changed-file list before committing. Confirm that the new focus helper and test are present and that the existing application entry points remain in place.
7. Use commit message: `CALLORIA v8.18.8 — mobile modal focus containment`.
8. Allow the existing production pipeline to run. Do not treat the source package or its focused tests as evidence that production has deployed successfully.

## Post-merge acceptance checks

1. Open CALLORIA at a phone viewport and open **More**.
2. Tab and Shift+Tab through the close control, search field and visible destinations. Focus must remain inside the dialog.
3. While the dialog is open, trigger a script or browser action that attempts to focus a control in the page behind it. Focus should return to the last valid dialog control or the first available dialog control.
4. Search for destinations and confirm hidden results are not keyboard focus stops.
5. Test disabled destinations, an empty search result, Escape, backdrop close and route selection.
6. Confirm closing the sheet restores the previous background state and returns focus to the More trigger.
7. Recheck that the primary dock, all secondary destinations, recruitment assessment and desktop navigation still work.

## Backend / environment impact

- No database migration.
- No new environment variable or secret.
- No authentication, permissions, customer records, queues, scoring or business logic change.
- No external provider or API integration.

## Verification boundary

The included Node regression suite and static checks passed in the package workspace. A full Vite production build, browser automation against the complete app, screen-reader testing with NVDA / VoiceOver / TalkBack, physical-device testing and production deployment were not run here. Confirm those separately before treating this release as production-verified.
