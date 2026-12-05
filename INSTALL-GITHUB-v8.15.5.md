# Install FLOORSHIFT 3D v8.15.5 through the GitHub website

This is a **cumulative targeted overlay**, not a full repository replacement. It assumes v8.15.4 and the earlier mobile layers are already installed.

## Files to replace
1. Repository root `vite.config.js` — replace with the included config. It retains all current build entries and previous v8.15.4 registration, then adds v8.15.5 after Knowledge Operations.
2. `build/calloria-case-crm-mobile-v8152.mjs` — replace with the included corrected plugin. It retains the v8.15.3 validator fix: `.case-editor` is checked in `js/case-desk-workbench.js`, where the application generates it dynamically, not in static `case-desk.html`.

## Files to add
3. `build/calloria-workforce-control-mobile-v8155.mjs`
4. `public/calloria-workforce-control-mobile-v8155.css`
5. `public/calloria-workforce-control-mobile-v8155.js`

## Steps
1. Download and extract the ZIP on your computer.
2. Open `github.com/zaksz1991/calloria` on `main`.
3. Edit the root `vite.config.js`; replace its complete contents with the supplied version and commit.
4. Edit `build/calloria-case-crm-mobile-v8152.mjs`; replace its complete contents with the supplied correction and commit.
5. Upload the new Vite plugin into `build/`.
6. Upload both new assets into `public/`.
7. Add the tests/docs to their corresponding folders if you want their verification history in source control. These are not runtime imports.

## Preserve
Do not replace the repository with ZIP contents. Preserve `.git`, all current app HTML/JS/CSS, `public/assets/`, GLB models, other Vite plugins, v8.14 shared mobile files, v8.15.0/8.15.1 Agent Desk assets, v8.15.2 Case/CRM assets, v8.15.4 Knowledge Operations assets, Supabase migrations/functions, package files, lockfile and Vercel environment variables.

Do not remove the v8.15.3 Case/CRM correction after uploading this package.

## What the patch changes
Only `workforce.html` receives the v8.15.5 CSS/runtime. It does not change auth, permission maps, API calls, shift calculations, attendance, or briefings.

## Deployment check
The source package's Node and Chromium fixture tests are not a full repository build. After committing, read the Vercel log from `vite build`: verify it prints `[calloria-workforce-control-mobile-v8155] Workforce Control mobile layer ready for workforce.html.` and then continues to the normal `dist` output. This package has not run the full project build, deployed to Vercel, or tested live authenticated workflows.
