# Install v8.15.4 through the GitHub website

This is a **cumulative targeted overlay**, not a full repository replacement.

## Before applying
The Vercel log supplied for commit `a0be31a` showed that the v8.15.2 Case/CRM plugin was registered, but its validator expected `.case-editor` in `case-desk.html` even though the application generates it in `js/case-desk-workbench.js`. This package includes the corrected v8.15.3 version of that plugin. Apply that replacement even when the earlier hotfix was already applied; the file is the same correction.

## Files to replace
1. Repository root: `vite.config.js` — use the complete version included in this package. It retains the existing build entries and plugin order, then registers v8.15.4 after Case/CRM.
2. `build/calloria-case-crm-mobile-v8152.mjs` — replace with the included v8.15.3 build-gate correction.

## Files to add
3. `build/calloria-knowledge-operations-mobile-v8154.mjs`
4. `public/calloria-knowledge-operations-mobile-v8154.css`
5. `public/calloria-knowledge-operations-mobile-v8154.js`

## Retained Case/CRM files
The ZIP also carries these prior v8.15.2 assets for comparison/retention. Keep them in `public/`:
- `calloria-case-crm-mobile-v8152.css`
- `calloria-case-crm-mobile-v8152.js`

Do not remove the existing v8.15.0 or v8.15.1 Agent Desk files, v8.14 files, production integration gate, earlier workforce plugins, or any other Vite imports.

## GitHub website workflow
1. Download and extract this package on your computer.
2. Open `github.com/zaksz1991/calloria` on the `main` branch.
3. Open the existing `build/calloria-case-crm-mobile-v8152.mjs`, use the edit control, replace its contents with the included file, and commit the change.
4. Open the root `vite.config.js`, replace its contents with the included version, and commit the change.
5. Open the `build` folder and use **Add file → Upload files** to add `calloria-knowledge-operations-mobile-v8154.mjs`.
6. Open the `public` folder and use **Add file → Upload files** to add the two v8.15.4 assets. Do not delete the two v8.15.2 Case/CRM assets.
7. The tests and documentation can be added to their matching folders for source-control history; they are not imported into the production runtime.

Use a separate commit for each group if the GitHub editor makes large file replacements difficult. Vercel deploys from `main` when the commits are pushed.

## Preserve
Do not replace the repository with the ZIP contents. Do not delete `.git`, `public/assets`, GLB models, existing app HTML/JS/CSS, Supabase migrations/functions, package files, lockfile, environment variables or other application build plugins.

## After the commit
Inspect the new Vercel deployment log. The earlier error `case-desk.html is missing required markup: class="case-editor"` should no longer occur because v8.15.3 checks the dynamic renderer source. Then confirm Vite reaches the production bundling stage. This package has not run the full Vite build against the complete repository and cannot certify deployment success.
