# FLOORSHIFT 3D / CALLORIA v8.14.3 — GUI Installation

**Repository:** `zaksz1991/calloria`  
**Branch:** `main`  
**Production:** `https://calloria.vercel.app`  
**Package:** Cumulative targeted overlay, not a full repository replacement.

## What this repairs

The prior mobile runtime enhanced every `header nav`, but its CSS only drew a mobile menu for a fixed list of named classes. Case Desk and Customer 360 use plain `header nav`; Customer Care uses `.header-meta`. Those elements could receive a hamburger toggle without receiving the corresponding drawer layout. v8.14.3 adds one explicit data-attribute contract for every enhanced header child.

## Files

Replace these existing files:

1. `vite.config.js` — cumulative v8.14.2 Vite configuration, including the shared mobile plugin registration.
2. `build/calloria-mobile-first-rebuild-v814.mjs` — v8.14.2 shared mobile integration plugin.
3. `public/calloria-mobile-first-v814.css` — v8.14.3 shared mobile stylesheet.
4. `public/calloria-mobile-first-v814.js` — v8.14.3 shared mobile runtime.

Add the supplied files:

- `tests/calloria-mobile-header-nav-v8143.test.mjs`
- `tests/fixtures/mobile-route-headers-v8143.html`
- `docs/MOBILE-HEADER-NAV-ACCEPTANCE-v8143.md`
- Release, verification and test-result notes.

The Vite configuration and mobile plugin are included to keep this package cumulative if v8.14.1/v8.14.2 have not yet been integrated. Before replacing `vite.config.js`, compare it with your current checkout and retain any genuinely newer source changes. Do not register the mobile plugin more than once; it must remain after `calloriaProductionIntegrationGatePluginV8()` in the v8.14.2 build sequence.

## GUI installation

1. Back up the current repository folder.
2. Open `zaksz1991/calloria` in GitHub Desktop and select **Repository → Show in Explorer**.
3. Extract this package and copy the contents into the repository root, preserving folder structure.
4. Replace only the four files listed above. Add the new test, fixture and documentation files.
5. Preserve `.git`, all unlisted project files, `public/assets/`, GLB files, Supabase migrations/functions, local environment files and Vercel configuration.
6. Review GitHub Desktop's changed-file list. Do not commit if unrelated files appear modified or deleted.
7. Commit with `CALLORIA v8.14.3 — cross-page mobile header navigation repair` and push to `main`.
8. Treat deployment as successful only after Vercel confirms the production build and deployment.

## Required acceptance

Follow `docs/MOBILE-HEADER-NAV-ACCEPTANCE-v8143.md`. Test 320, 360, 390 and 430px widths, portrait and landscape, on each listed page. Verify menu open/close, link navigation, Escape focus restoration, independent drawer scrolling and desktop restoration.

This is not a full mobile certification. Recruitment assessments, workspaces, tables, dialogs, 3D play and all operations still require separate visual and interaction acceptance.
