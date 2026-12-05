# GUI Installation — FLOORSHIFT 3D v8.17.0

## Package type

This is a **cumulative targeted overlay**, not a full repository replacement. It is intended for the existing `zaksz1991/calloria` repository on `main`. It assumes earlier v8.16.3 through v8.16.9 integration layers are installed.

Do not delete or replace the whole repository with this ZIP. Do not replace `index.html`, `js/main.js`, `styles.css`, the simulator engines, GLB/GLTF files, Supabase migrations/functions, `.env` settings, or any unlisted application files.

## Files to replace

1. Root `vite.config.js` — replace with the package copy. It carries forward the existing plugin chain and registers the new v8.17.0 plugin after Organisation Administration.
2. `build/calloria-organization-admin-mobile-v8168.mjs` — replace with the package copy. This is the v8.16.9 correction that checks individual class tokens in multi-class attributes, avoiding the earlier `org-grid` false positive.
3. `public/calloria-organization-admin-mobile-v8168.css` — retain the existing file; add the package copy only if it is missing.

## Files to add

1. `build/calloria-supervisor-command-centre-mobile-v8170.mjs`
2. `public/calloria-supervisor-command-centre-mobile-v8170.css`

The test, documentation and evidence files may be retained in the repository for traceability; they are not required by the production runtime. The plugin itself requires the two production files above.

## Recommended GUI workflow with GitHub Desktop

1. Download the ZIP and extract it to a separate folder using Windows File Explorer.
2. Open the existing CALLORIA repository folder that GitHub Desktop manages. Keep its `.git` folder untouched.
3. Copy the two replacement files to their matching paths in the existing repository, accepting replacement only for those named files.
4. Copy the two new production files into the indicated `build` and `public` folders. Create folders only if they do not already exist.
5. Review the changed-file list in GitHub Desktop. It should include the two replacements and the two new runtime files (plus any documentation/tests you chose to retain). It must not show deletion of project assets or source folders.
6. Commit with a message such as `v8.17.0 mobile supervisor and promise control` and push to `main`.
7. Open the Vercel deployment for that commit and inspect the complete build log. Confirm all integration plugins initialise and Vite proceeds into production bundling. A plugin's `configResolved` success line alone does not prove the full build passed.

## GitHub website alternative

Use **Add file → Upload files** for the two new files, selecting their full target paths. For replacements, open each named file in GitHub, use Edit, replace the complete contents with the corresponding package file and commit. Do not edit or overwrite unrelated files.

## Expected order in Vite

The v8.17.0 plugin is registered immediately after `calloriaOrganizationAdminMobileV8168Plugin()`. It must remain after the Organisation Admin plugin because it validates the view shell and its own selector contracts. Do not duplicate the import or plugin registration.

## No configuration or data migration

- No new npm package.
- No environment variable changes.
- No Supabase migration.
- No Edge Function changes.
- No schema or seed-data changes.

## Rollback

Use GitHub Desktop's History view to revert the v8.17.0 commit if a later deployment reveals a problem. Do not remove the previously installed v8.16.x plugin chain.
