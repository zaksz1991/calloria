# GUI installation — v8.16.2 Operations Intelligence Mobile

## Package type
Cumulative targeted overlay. It includes the validated v8.16.1 `vite.config.js`, prior v8.15.x–v8.16.1 mobile plugin/build/public files, and the new v8.16.2 Operations Intelligence files. It is not a complete repository replacement.

## Install with GitHub website
1. Open `https://github.com/zaksz1991/calloria` on the `main` branch.
2. Open the root `vite.config.js`, choose Edit, and replace its contents with the package's `vite.config.js`. This config carries forward v8.16.1 and registers v8.16.2 after the Support Router plugin.
3. Upload `build/calloria-operations-intelligence-mobile-v8162.mjs` to the repository's `build/` folder.
4. Upload `public/calloria-operations-intelligence-mobile-v8162.css` and `public/calloria-operations-intelligence-mobile-v8162.js` to `public/`.
5. Upload the test and documentation files if you want the acceptance checks retained in the repository.
6. Commit the changes. Vercel will deploy from the configured GitHub branch.

## Preserve
Do not delete or replace the application source, `operations-intelligence.html`, its original stylesheet, `js/operations-intelligence-workbench.js`, `js/operations-intelligence-engine.js`, Edge Functions, Supabase migrations, `.env`/Vercel settings, `.git`, GLB assets, or prior `build/` and `public/` files. Do not upload this overlay as if it were a full app.

## No backend changes
No SQL, Edge Function, secrets, dependency, Node engine or environment setting changes are required. The existing server function remains responsible for role scoping, aggregate reporting and customer-content exclusion.

## Deployment verification
After commit, inspect the Vercel deployment log. A successful result must pass `preinstall`, `prebuild` (including navigation and v8 integration audits), configuration resolution, and the complete Vite build. This package has not run against your complete repository or Vercel environment. If Vercel fails, send the complete log from the first error line onward; do not infer success from fixture tests.
