# Install v8.16.1 — GUI / GitHub Desktop

## Package type

Cumulative targeted overlay. It is **not** a full repository replacement. This package carries forward the v8.16.0 mobile integration chain and adds the Support Router responsive layer. It assumes the original CALLORIA repository and previous v8.15.x/v8.16.0 layers are already installed.

## Apply

1. Download and extract `FLOORSHIFT_3D_v8.16.1_Support_Router_Mobile.zip`.
2. Open the extracted package and your local `calloria` repository folder in File Explorer/GitHub Desktop.
3. Replace the repository's root `vite.config.js` with the included `vite.config.js`.
4. Copy `build/calloria-support-router-mobile-v8161.mjs` into the repository's `build` folder.
5. Copy `public/calloria-support-router-mobile-v8161.css` and `public/calloria-support-router-mobile-v8161.js` into the repository's `public` folder.
6. Do **not** copy `tests/fixtures`, browser screenshots, or tests into production. They are verification evidence only.
7. Preserve the original `support-router.html`, `styles/support-router.css`, `js/support-router-workbench.js`, `js/routing-engine.js`, `supabase/functions/calloria-contact-routing`, migrations, environment variables and all other assets/source files.
8. Inspect the changed-file list in GitHub Desktop. Expected production changes are the root Vite config, one new build plugin and two new public assets. The carried-forward prior plugin chain must still be present.
9. Commit and push to `main` only after the diff is correct. Vercel should then build from that commit.

## Expected behavior

At widths <=900px, top navigation collapses. The guest can jump to the support request form or private status checker. Selecting a platform exposes its pressed state and keyboard focus remains on the selected product after the original renderer recreates its buttons. The support form, consent, privacy note and generated code all remain readable without horizontal page scrolling. At widths >900px, original desktop layout/navigation return.

## Important

This does not alter routing, privacy or data rules. Do not replace the original request workbench, routing engine, Supabase functions, SQL migrations, secrets or environment variables. The included Vite config retains the v8.16.0 plugin registrations and previous Case/CRM validator correction; it still requires every original repository plugin/file to exist.
