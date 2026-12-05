# GUI installation — FLOORSHIFT 3D v8.16.8

## Package type
Cumulative targeted overlay. It is not a complete repository replacement. The package assumes the v8.16.7 Core Simulator integration and earlier mobile layers are already in the repository.

## Replace
1. `vite.config.js` — replace the entire file with the included copy. It retains the existing v8.16.7 plugin order and adds the v8.16.8 Organisation plugin immediately after it.

## Add
1. `build/calloria-organization-admin-mobile-v8168.mjs`
2. `public/calloria-organization-admin-mobile-v8168.css`

The tests, fixture, documentation and screenshots are not production runtime dependencies.

## GUI steps
1. Download and extract `FLOORSHIFT_3D_v8.16.8_Organisation_Admin_Mobile.zip`.
2. Open `zaksz1991/calloria` on GitHub.
3. Open the repository's `vite.config.js`, choose Edit, replace its entire contents with the package copy and commit.
4. Use Add file → Upload files to add the build plugin under `build/` and the stylesheet under `public/`, preserving their paths.
5. Commit the new files to `main` so Vercel receives the change.

## Preserve
Do not delete or replace:
- `index.html`, `js/main.js`, `styles.css`, or `js/production-world.js`.
- Existing v8.14–v8.16.7 build plugins and their public assets.
- The v8.16.3 Operations Intelligence validator correction already carried through later upgrades.
- Supabase migrations, functions, project configuration, environment variables, RLS policies, or secrets.
- `public/assets/`, GLB/GLTF models, Three.js dependencies, lockfiles, `.git`, or unrelated workbench files.

No application JavaScript, database migration, Edge Function, environment variable, npm package or external service is changed by this release.

## Expected Vercel log line
`[calloria-organization-admin-mobile-v8168] Local/cloud organisation workspace, member, policy, role-matrix and audit contracts validated; permissions and persistence remain unchanged.`

That log line means the configuration contract ran. It does not prove that the complete production build has succeeded; confirm Vite bundling and the postbuild artifact audit also finish.
