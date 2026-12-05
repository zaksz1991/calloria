# Install v8.15.3 — Case Desk build-gate correction

This is a narrow correction to the v8.15.2 Vite plugin. It is not a full repository replacement.

## Required file replacement

1. Download and extract this package.
2. Open the extracted package and your local `calloria` repository in separate File Explorer windows.
3. In the extracted package, open `build` and locate `calloria-case-crm-mobile-v8152.mjs`.
4. In your repository, open the same `build` folder.
5. Replace the repository's existing `build/calloria-case-crm-mobile-v8152.mjs` with the supplied corrected file.
6. Do not replace `vite.config.js`. Your Vercel log shows that the Case/CRM plugin is already imported and registered. The failing assertion is inside the plugin file itself.
7. Optionally copy the updated regression test `tests/case-crm-mobile-v8152.test.mjs` and the supplied verification documents into the repository.

## Do not replace

Do not replace the application HTML, workbench JavaScript, CSS, Agent Desk plugins, assets, GLB models, Supabase functions, migrations, environment variables or secrets for this fix.

## GitHub Desktop

1. Open the `calloria` repository in GitHub Desktop.
2. Confirm the production change list contains the replacement build plugin only (plus optional test/documentation files).
3. Commit with a message such as `Fix dynamic Case Desk markup validation`.
4. Push the change to `main`.
5. Open the resulting Vercel deployment and confirm it passes the configuration stage and proceeds into `vite build`.

## Expected result

The Case/CRM plugin should no longer demand `.case-editor` in the static HTML shell. It checks the marker in the Case Desk workbench source instead. If the renderer marker is removed in a future change, the build gate still fails with a targeted error.

This package has not been pushed or deployed by the assistant. A passing local regression test is not a substitute for the next Vercel build result.
