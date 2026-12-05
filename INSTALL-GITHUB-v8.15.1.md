# Install v8.15.1 through a graphical Git workflow

## Before copying

This patch is designed for the current `main` branch that already contains v8.15.0. Keep the repository's existing project files. Do not delete or replace the repository folder, `.git`, assets, GLB models, Supabase files, application code or environment configuration.

## Files to add

Copy these new files from the extracted package into the matching repository folders:

- `build/calloria-agent-desk-mobile-v8151.mjs`
- `public/calloria-agent-desk-mobile-v8151.css`
- `public/calloria-agent-desk-mobile-v8151.js`

The `tests`, `docs`, `evidence` and report files are verification material; retain them in the repository if you want the test record alongside the upgrade.

## Replace the Vite configuration

Replace the repository root `vite.config.js` with the supplied `vite.config.js`. This version keeps the current configured entries and plugin chain and registers `calloriaAgentDeskMobileV8151Plugin()` after `calloriaAgentDeskMobileV8150Plugin()`.

The existing v8.15.0 source must still be present:

- `build/calloria-agent-desk-mobile-v8150.mjs`
- `public/calloria-agent-desk-mobile-v8150.css`
- `public/calloria-agent-desk-mobile-v8150.js`

Also preserve all plugin modules imported by the Vite config. If your local `vite.config.js` has changes newer than the package copy, merge only the v8.15.1 import and final plugin registration into that newer file instead of overwriting those changes.

## Commit through GitHub Desktop or GitHub web

1. Open the existing `zaksz1991/calloria` repository on the `main` branch.
2. Add the three new files to their respective folders and replace the root `vite.config.js`.
3. Review the changed-file list. It should show the intended Vite config update, one new build plugin and two new public assets, plus any verification material you choose to include.
4. Confirm no existing models, Supabase files, application logic, `.git` data or environment settings were removed.
5. Commit the changes with a message such as `feat: improve Agent Desk mobile navigation and composer`.
6. Review the GitHub Actions and Vercel result before treating the upgrade as deployed.

## No additional setup

No new npm package, database migration, Supabase secret, Vercel environment variable or provider connection is required by this patch. The browser test runner requires Python Playwright and Chromium only for local verification; these are not app dependencies.
