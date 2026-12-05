# GUI installation — FLOORSHIFT 3D v8.15.7

## Package type

Cumulative targeted overlay. It is not a complete repository replacement. It assumes the earlier v8.15.0–v8.15.6 mobile layers are already installed in the CALLORIA repository.

## Files to add/replace

1. Replace root `vite.config.js` with the included version. It retains the existing v8.15.0–v8.15.6 registrations and appends v8.15.7.
2. Add `build/calloria-routing-control-mobile-v8157.mjs`.
3. Add `public/calloria-routing-control-mobile-v8157.css`.
4. Add `public/calloria-routing-control-mobile-v8157.js`.
5. Retain/replace `build/calloria-case-crm-mobile-v8152.mjs` only with the carried forward corrected version from v8.15.3. Do not remove it.
6. Keep the included `tests`, `docs`, `evidence` and reports for source and regression reference. They are not runtime dependencies.

## GitHub web interface

- Open `https://github.com/zaksz1991/calloria` and select the `main` branch.
- Use **Add file → Upload files** for the two new public assets and plugin file; place each file in its exact folder. Create `build` or `public` folder paths as needed through the upload interface.
- Open `vite.config.js`, choose the edit control, replace its content with the included file, and commit the change.
- Upload the corrected Case/CRM plugin only if the repository still has the earlier faulty version. If v8.15.3 already corrected it, do not overwrite a later fix.
- Commit the new tests and docs if desired; they do not need to be published as app assets.

## Preserve

Do not delete or replace other `build/`, `public/`, `styles/`, `js/`, Supabase, migrations, `.env`, Vercel settings, `package.json`, `package-lock.json`, `.git` or 3D asset/model files. No new npm package, environment variable, Supabase migration or Edge Function is required.

## Deployment verification

A new GitHub commit should trigger the existing Vercel deployment. Confirm that the deployment selects `routing-control.html`, reports the v8.15.7 mobile plugin ready, and passes the full production bundle. This package's tests do not substitute for the actual Vercel build or authenticated Edge Function verification.
