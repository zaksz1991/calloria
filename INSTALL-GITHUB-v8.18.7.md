# CALLORIA v8.18.7 — Installation

## Package type

Cumulative mobile navigation / accessibility source overlay based on v8.18.6. It is not a complete CALLORIA application replacement.

## Replace these files

- `index.html`
- `js/calloria-mobile-navigation-v8176.js`
- All existing `tests/*.test.mjs` files included in this package (their cumulative release-marker assertions are advanced to v8.18.7).

## Add these files

- `js/calloria-mobile-modal-isolation-core-v8187.mjs`
- `calloria-mobile-modal-isolation-v8187.css`
- `tests/calloria-mobile-modal-isolation-v8187.test.mjs`
- `CHANGELOG-v8.18.7.md`
- `README.md`
- `SOURCE-REVIEW.md`
- `VERIFICATION-v8.18.7.md`
- `TEST-RESULTS-v8.18.7.txt`
- `PACKAGE-MANIFEST.txt`

The package also retains the earlier v8.18.4–v8.18.6 cumulative navigation, accessibility and assessment helper files required by the overlay chain. Do not delete those earlier modules.

## GUI merge

1. Back up the existing project folder.
2. Extract this ZIP in File Explorer.
3. Merge its contents into the existing CALLORIA project root, replacing only the files listed above and adding the new files.
4. Preserve `.git`, `package.json`, lockfile, Vite configuration, `.env` files, Supabase configuration, backend functions, all original game/runtime files, and `public/assets/` including all GLB models.
5. Check that `index.html` displays `CALLORIA · RELEASE v8.18.7` and includes the new stylesheet link.
6. Review the changed-file list before committing and pushing through the existing project workflow.

## Acceptance checks

1. Open CALLORIA at a phone viewport and open **More**.
2. Confirm focus moves into the More sheet and the background app shell, skip link, dock and toast host become inert / hidden from assistive technology.
3. Press Tab and Shift+Tab repeatedly; focus must remain within the sheet.
4. Scroll the sheet; the sheet content should scroll while the document behind it remains fixed.
5. Press Escape. Confirm the sheet closes, the exact prior `inert` / `aria-hidden` states are restored, and focus returns to the More trigger.
6. Repeat by closing with the close button and backdrop. Confirm background state is restored on both paths.
7. Search and select a destination. Confirm navigation still works and the five-item dock / all 17 route IDs remain intact.
8. Recheck desktop width, recruitment assessment mode and immersive gameplay; the mobile modal must not leave background areas inert after being suppressed.

## Environment and data

No dependency, API, database migration, Supabase Edge Function, environment variable, credential, telephony integration or 3D asset is required. The full application build and live deployment must be confirmed by the project's normal production pipeline after merging.
