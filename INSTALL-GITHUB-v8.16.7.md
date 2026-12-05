# GUI installation — FLOORSHIFT 3D v8.16.7

## Package type

This is a **cumulative targeted overlay**, not a full repository replacement. Do not delete the repository or replace the full project with this package.

## Files to replace in GitHub

Use the GitHub website or GitHub Desktop to replace the complete contents of these existing files with the matching package copies:

1. `vite.config.js`
2. `build/calloria-operations-intelligence-mobile-v8162.mjs` — retains the v8.16.3 correction for the quoted `'Authorization'` header while requiring the signed-in session Bearer token.
3. `build/calloria-customer-care-mobile-v8164.mjs`
4. `build/calloria-asset-inspector-mobile-v8165.mjs`
5. `build/calloria-voice-operations-mobile-v8166.mjs`

## New files to add

Add these exact files, retaining the folder paths:

- `build/calloria-core-simulator-mobile-v8167.mjs`
- `public/calloria-core-simulator-mobile-v8167.css`
- `public/calloria-core-simulator-mobile-v8167.js`

The package also contains the v8.16.7 Node test, synthetic browser fixture/runner, screenshots and reports. Those are verification/support files, not production runtime dependencies.

## GUI steps

1. Download and extract `FLOORSHIFT_3D_v8.16.7_Core_Simulator_Mobile.zip` on your computer.
2. Open the repository `zaksz1991/calloria` on GitHub.
3. For every file listed under “replace”, open its exact path, choose Edit, replace the entire file contents with the matching extracted file, and save/commit the change.
4. For every file listed under “add”, use Add file → Upload files, preserve its folder path and commit it.
5. Keep the changes in the `main` branch so Vercel uses the updated repository.

## Preserve these existing project files

Do not replace or delete:

- `index.html`
- `styles.css`
- `js/main.js`
- `js/production-world.js`
- existing `public/assets/` files, GLB/GLTF models and textures
- Three.js/package dependencies, `package.json` or lockfile
- Supabase migrations, functions, configuration, environment variables and secrets
- all existing desk/workbench modules, data stores, tests and unrelated build plugins
- `.git` and all other unlisted project files

No new npm dependency, environment variable, database migration or Edge Function is introduced by this overlay.

## Expected integration message

During the next Vercel build, Vite configuration should print a line similar to:

`[calloria-core-simulator-mobile-v8167] Core game shell and Three.js touch-control contracts validated for index.html; original game/workstation logic retained.`

That message confirms the plugin's configuration contract check ran. It does **not** by itself prove the rest of the production bundle succeeded; check that the Vercel build continues through Vite transformation and completes successfully.
