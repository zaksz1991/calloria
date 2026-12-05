# Install v8.15.2 using File Explorer and GitHub Desktop

## Before installing

This package is a cumulative targeted overlay, not a full CALLORIA repository. It retains the v8.15.1 Agent Desk plugin/assets and replaces the root Vite configuration with the next registration step. The repository must already contain the v8.15.0 Agent Desk plugin, v8.14 shared mobile/assessment plugins, production integration gate and all earlier application files referenced by `vite.config.js`.

Do not delete the existing repository, `.git`, `public/assets`, GLB models, Supabase functions/migrations, `.env` files or any files not explicitly listed below.

## Files to copy

1. Open the extracted `FLOORSHIFT_3D_v8.15.2_Case_Desk_Customer_360_Mobile` folder and your local `calloria` repository folder in two File Explorer windows.
2. Replace the repository-root `vite.config.js` with the package's `vite.config.js`.
3. Copy `build/calloria-case-crm-mobile-v8152.mjs` into the repository's `build` folder.
4. Copy these two files into the repository's `public` folder:
   - `calloria-case-crm-mobile-v8152.css`
   - `calloria-case-crm-mobile-v8152.js`
5. Keep the supplied v8.15.1 files in place. The package includes them under the same relative paths: `build/calloria-agent-desk-mobile-v8151.mjs`, `public/calloria-agent-desk-mobile-v8151.css`, and `public/calloria-agent-desk-mobile-v8151.js`. Do not remove them.
6. Copy the `tests`, `docs`, `evidence`, and the v8.15.2 markdown/JSON reports if you want the regression suite and visual proof retained in the repository.

## Do not replace

- `case-desk.html`, `customer-360.html`
- `styles/case-desk.css`, `styles/customer-360.css`
- `js/case-desk-workbench.js`, `js/customer-360-workbench.js`
- Supabase Edge Functions, database migrations, auth settings, RLS policies or secrets
- Agent Desk v8.15.0/v8.15.1 files already in the repository
- `public/assets`, models, game/world files, or other pages

The new Vite plugin checks that the existing entry points, stylesheets and workbench scripts are present. It injects its CSS and runtime only on `case-desk.html` and `customer-360.html`.

## GitHub Desktop

1. Open the `calloria` repository in GitHub Desktop.
2. Review the changed-file list. It should show the root Vite config, the v8.15.2 plugin/assets, and any tests/docs/evidence you copied.
3. Confirm that no existing HTML, workbench logic, Supabase, `.env`, asset or model file was deleted or unintentionally modified.
4. Commit with a message such as `Improve Case Desk and Customer 360 mobile workflow`.
5. Push the commit to `main` only after the local review is clean.
6. Inspect the GitHub Actions and Vercel deployment results. This package has not been pushed or deployed by this process.

## Expected result

At widths up to 900px, the Case Desk queue and selected-case detail become separate views; the Customer 360 search results and selected profile become separate views. Both pages have a compact navigation menu. CRM dialogs fit within the mobile viewport and keep their action buttons reachable. Desktop layouts retain their multi-column workspaces.

## Verification boundary

The included Node tests and Chromium tests cover the plugin contract and synthetic fixtures based on the inspected production DOM. They do not replace a full production build or a check against the live Supabase-backed pages. Verify the deployed routes and real Android/iPhone devices after the commit is deployed.
