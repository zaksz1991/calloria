# Install v8.16.0 — GUI / GitHub Desktop

## Package type

Cumulative targeted overlay. It is **not** a full repository replacement. The ZIP includes the previous v8.15.9 overlay files for continuity, but your project must already contain the original CALLORIA repository sources and previously installed v8.15.x layers.

## Apply

1. Download and extract `FLOORSHIFT_3D_v8.16.0_Sales_Desk_Mobile.zip`.
2. Open your local `calloria` repository folder and the extracted package in File Explorer.
3. Replace the repository's root `vite.config.js` with the included `vite.config.js`.
4. Copy `build/calloria-sales-desk-mobile-v8160.mjs` into the repository's `build` folder.
5. Copy `public/calloria-sales-desk-mobile-v8160.css` and `public/calloria-sales-desk-mobile-v8160.js` into the repository's `public` folder.
6. Do not copy the `tests/fixtures/plugin-project` directory into production. The package tests/docs are evidence only.
7. Preserve all original source files, including `sales-desk.html`, `styles/sales-desk.css`, `js/sales-desk-workbench.js`, `js/sales-desk-engine.js`, `assets/ruffneck-catalog.json`, and all Supabase functions/migrations.
8. Compare the changed files in GitHub Desktop. Commit only when the diff contains the expected Vite config registration, one new build plugin and two public assets.
9. Push the commit to `main`; Vercel should build from that commit.

## Important

The included Vite config carries forward all v8.15.9 registrations, including the Case/CRM validator correction. It still assumes the full repository's other build plugins and files are present. Do not replace `package.json`, `package-lock.json`, Edge Functions, SQL migrations, environment variables or the original Sales Desk workbench.

## Expected behavior

At phone/tablet widths (900px and below), the default workspace view is Pipeline. `New opportunity` opens the existing opportunity form. Selecting a pipeline item changes to Detail only after the original workbench has rendered the selected opportunity. `Back to opportunities` returns to the queue. The staff navigation collapses and the portfolio reference can be expanded. Desktop retains all three work panels.
