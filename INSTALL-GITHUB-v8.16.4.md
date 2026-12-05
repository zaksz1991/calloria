# GUI installation — FLOORSHIFT 3D v8.16.4

This package is a cumulative targeted overlay. It is **not** a full repository replacement.

## Before installing

The repository must already contain the CALLORIA v8.14–v8.16.2 mobile layers and the original Customer Care / case source files. The package includes the v8.16.3 Operations Intelligence build-gate correction again, so the earlier false-positive validator is fixed as part of this upgrade.

## Files to replace

1. Replace the repository-root `vite.config.js` with the package's `vite.config.js`.
2. Replace `build/calloria-operations-intelligence-mobile-v8162.mjs` with the package's corrected version. This is the v8.16.3 build-gate fix.

## Files to add

3. Add `build/calloria-customer-care-mobile-v8164.mjs`.
4. Add `public/calloria-customer-care-mobile-v8164.css`.
5. Add `public/calloria-customer-care-mobile-v8164.js`.

Keep the folders exactly as shown. GitHub's web editor can replace or create each file without using Command Prompt, PowerShell or a local terminal.

## Preserve

Do not delete or replace the rest of the repository. Preserve:

- `.git` and all existing source files;
- `customer-care.html`, `styles/customer-care.css`, `js/customer-care-workbench.js`, `js/customer-care-engine.js` and `js/case-desk-engine.js`;
- all prior v8.14–v8.16 mobile plugin files and public assets;
- `public/assets/`, GLB models, 3D assets and original styles;
- Supabase migrations, Edge Functions, RLS policies and environment variables;
- `package.json`, lockfile, Vercel configuration and build-audit tools.

## Commit and deployment

Commit the changes to `main`. Vercel should then run the normal build. The corrected Operations Intelligence plugin should pass its auth-source contract at configuration time; the v8.16.4 Customer Care plugin should then validate the customer-care page and inject its CSS/runtime.

A successful local fixture test is not a production build. Do not mark this upgrade deployed until the new Vercel log completes `vite build` successfully. If a new error appears, use that exact error rather than reverting to older files.
