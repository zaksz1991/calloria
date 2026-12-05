# FLOORSHIFT 3D / CALLORIA v8.14.2 — GUI Installation

**Repository:** `zaksz1991/calloria`  
**Branch:** `main`  
**Production site:** `https://calloria.vercel.app`  
**Package type:** Cumulative mobile-layer integration overlay. Not a full repository snapshot.

## What this release addresses

The v8.14.1 integration package activates the shared mobile CSS/runtime across the 20 Vite HTML entries. This v8.14.2 release builds on that integration and corrects several actual page structures: the simulator's large sidebar, the Agent Desk three-panel layout, staff navigation drawers, and the separate Performance, Workforce and Customer Care layouts.

The package contains the v8.14.1 Vite integration as well as updated mobile assets. It can be installed as one cumulative mobile-layer update; v8.14.1 does not need to be installed as a separate commit first.

## Files included

Replace these four existing files:

1. `vite.config.js` — complete replacement based on the publicly inspected current `main` Vite configuration, with the mobile plugin registered after the production integration gate.
2. `build/calloria-mobile-first-rebuild-v814.mjs` — complete replacement for the mobile HTML integration plugin; retains the one-plugin/20-entry guard.
3. `public/calloria-mobile-first-v814.css` — complete replacement shared responsive stylesheet.
4. `public/calloria-mobile-first-v814.js` — complete replacement shared mobile runtime.

Add these files:

- `tests/calloria-mobile-v8142-regression.test.mjs`
- `tests/fixtures/mobile-layout-preview.html` (isolated layout fixture; not part of the deployed app)
- `docs/MOBILE-ROUTE-ACCEPTANCE-v8142.md`
- `docs/MOBILE-ROUTE-SELECTOR-MAP-v8142.md`
- release, verification and test-result notes.

## Installation in GitHub Desktop / File Explorer

1. Back up the current local `calloria` repository folder.
2. Open the existing repository in GitHub Desktop and choose **Repository → Show in Explorer**.
3. Extract the package in File Explorer.
4. Copy the package contents into the repository root, preserving directory structure.
5. Replace only the four files listed above. Add the two test/fixture files and the documentation files.
6. Do not delete `.git`, `public/assets/`, GLB files, any unlisted source files, Supabase migrations/functions, `.env` files or Vercel settings.
7. Compare the included `vite.config.js` with your current local file before replacing it. It matches the latest publicly inspected main configuration; retain any genuinely newer imports, plugins or build entries that are already present in your working checkout, while adding the one mobile plugin import and registration exactly once after `calloriaProductionIntegrationGatePluginV8()`.
8. In GitHub Desktop, inspect the changed-file list. It should contain only the four replacement files, the new test/fixture and documentation files.
9. Commit as `CALLORIA v8.14.2 — phone navigation and workspace repair` and push to `main`.
10. Treat the release as deployed only after Vercel reports a successful production deployment.

## Mobile QA diagnostic

After a successful preview deployment, append `?mobileaudit=1` to any application route, for example:

`https://calloria.vercel.app/?mobileaudit=1`

A **MOBILE QA** button appears. Open it and select **Refresh report**. The JSON includes route, viewport width/height, document width, horizontal overflow, orientation and element-bound offenders. It deliberately excludes input values, customer names, contact details, transcripts and message contents.

This report is a diagnostic aid, not a substitute for checking clipped text, overlapping controls, tap behaviour, keyboard occlusion or workflow completion.

## Acceptance sequence

1. Test the simulator at 320, 360, 390 and 430 CSS-pixel widths.
2. Open **More** and verify the full navigation appears and can be dismissed with Escape or the backdrop.
3. Complete recruitment and aptitude assessment; verify every answer option and Next/Back controls remain visible.
4. Enter the 3D world; use movement, look, run and workstation interaction controls.
5. Test Agent Desk login, queue selection, customer interaction, wrap-up and table scrolling.
6. Test Workforce activity, shift controls and Performance promotion actions.
7. Test Customer Care, Support Router, Case Desk, Customer 360, knowledge, voice, email, live chat, social, WhatsApp, SMS, routing and operations intelligence pages.
8. Repeat in landscape, then on a physical Android phone and iPhone.

See `docs/MOBILE-ROUTE-ACCEPTANCE-v8142.md` for route-by-route requirements.

## Verification boundary

Seven focused Node regression tests pass. JavaScript syntax checks pass. CSS parser validation reports zero syntax errors. The full project test suite, production Vite build, Vercel build/deployment, live-browser route walkthrough and physical-device tests remain pending. Do not call the whole application responsive until the route acceptance evidence is recorded.
