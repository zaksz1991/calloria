# Install FLOORSHIFT 3D v8.15.6 through GitHub (GUI only)

This is a **cumulative targeted overlay**, not a full repository replacement. It assumes the prior v8.15.0–v8.15.5 mobile layers and all core project files are already present.

## Replace
1. Repository root `vite.config.js` — replace with the included version. It retains the previous v8.15.5 registration and adds v8.15.6 after it.
2. `build/calloria-case-crm-mobile-v8152.mjs` — replace with the included corrected validator. It keeps the v8.15.3 fix that checks the dynamically generated `.case-editor` in `js/case-desk-workbench.js`.

## Add
3. `build/calloria-performance-career-mobile-v8156.mjs`
4. `public/calloria-performance-career-mobile-v8156.css`
5. `public/calloria-performance-career-mobile-v8156.js`

## GUI installation
1. Download and extract the ZIP on the computer.
2. Open `github.com/zaksz1991/calloria` on branch `main`.
3. Open the repository's `vite.config.js`, choose Edit, replace the complete contents with the package version, and commit.
4. Open `build/calloria-case-crm-mobile-v8152.mjs`, replace its full contents with the included correction, and commit.
5. Use **Add file → Upload files** to add the new plugin under `build/` and the CSS/JS assets under `public/`. Commit the additions.
6. Add the tests and docs to their matching folders if you want the verification history committed. They are not imported into production.

## Preserve
Do not delete or replace the rest of the repository. Preserve `.git`, all 20 HTML entries, `js/performance-workbench.js`, `js/performance-engine.js`, `styles/performance.css`, all prior mobile runtime files, GLB/model assets, Supabase migrations/functions, `package.json`, lockfile and Vercel environment variables. Keep every prior plugin registration.

## Expected Vercel build line
The Vite configuration stage should log:

`[calloria-performance-career-mobile-v8156] Performance & Career mobile layer ready for performance.html.`

Then verify that Vite continues through normal production bundling and writes `dist`. This package does not claim that the full repository build, Vercel deployment or authenticated staff workflow has been run.
