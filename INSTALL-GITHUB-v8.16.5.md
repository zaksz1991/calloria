# GUI Installation — FLOORSHIFT 3D v8.16.5

## Package type

Cumulative targeted overlay. It is **not** a complete repository replacement. It assumes the preceding v8.16.0–v8.16.4 upgrades are installed in `zaksz1991/calloria`.

## Replace one existing file

1. Open the repository on GitHub and open `vite.config.js` on the `main` branch.
2. Choose Edit, replace the complete file with the package's `vite.config.js`, and commit the change. This cumulative config retains the v8.16.4 Customer Care registration and adds the Asset Inspector plugin after it.

## Add or replace these production files

- Add `build/calloria-asset-inspector-mobile-v8165.mjs`.
- Add `public/calloria-asset-inspector-mobile-v8165.css`.
- Add `public/calloria-asset-inspector-mobile-v8165.js`.
- Replace `build/calloria-operations-intelligence-mobile-v8162.mjs` with the included copy. This carries forward the v8.16.3 correction that accepts quoted and unquoted `Authorization` object keys while requiring `session.access_token` as the Bearer token.
- Replace `build/calloria-customer-care-mobile-v8164.mjs` with the included copy so the Vite config and plugin stay aligned.

Use GitHub's **Add file → Create new file** for new paths. For existing files, open the file and use the pencil/Edit control. Paste the complete included contents, then commit to `main`.

## Do not replace or delete

Preserve the rest of the repository, including:

- `.git` history and existing `vite.config.js` imports for all earlier plugins (the included file references those existing files).
- `asset-inspector.html`.
- `styles/glb-asset-inspector.css`.
- `js/glb-asset-inspector.js`.
- `js/glb-asset-loader.js` and `js/glb-asset-registry.js`.
- `public/assets/models/` and all GLB/GLTF/texture assets.
- Previous v8.14/v8.15/v8.16 plugins and public assets.
- Supabase configuration, Edge Functions, migrations, environment variables, package files and lockfile.

No npm dependency, environment variable, database migration or Supabase change is introduced.

## Commit message

`v8.16.5: make 3D asset inspector mobile-first`

## Deployment verification

After the commit, inspect the Vercel deployment. Confirm that the install preflight, navigation audit, integration audit and every registered plugin config check pass, then confirm Vite reaches the normal production bundling stage. This package has not been built against the complete repository and does not claim deployment success.
