# GUI installation — FLOORSHIFT 3D v8.15.9

## Release boundary
This is a **cumulative targeted overlay**, not a full repository replacement. It assumes v8.15.0 through v8.15.8 have already been installed in `zaksz1991/calloria`.

## Apply with GitHub Desktop / File Explorer
1. Download and extract `FLOORSHIFT_3D_v8.15.9_Omnichannel_Inbox_Mobile.zip`.
2. In File Explorer, open the extracted package and the local CALLORIA repository side by side.
3. Replace the repository root `vite.config.js` with the included file.
4. Add `build/calloria-omnichannel-inbox-mobile-v8159.mjs` to the repository's `build` folder.
5. Add `public/calloria-omnichannel-inbox-mobile-v8159.css` and `public/calloria-omnichannel-inbox-mobile-v8159.js` to the repository's `public` folder.
6. This package also carries forward the corrected Case/CRM build validator, Routing Control plugin/assets and Voice Practice plugin/assets. Replace those matching v8.15.2, v8.15.7 and v8.15.8 files with the package copies so the root config and carried-forward plugin versions stay aligned. Do not delete other v8.15.x files that are not included.
7. Preserve all unlisted application source, `.git`, public assets/GLB models, Supabase migrations/functions, `.env` files and Vercel environment configuration.
8. Open GitHub Desktop and review the file list and diff. The new plugin must be registered after v8.15.8 in `vite.config.js`, and the five existing multi-page inputs must remain unchanged.
9. Commit and push the overlay through GitHub Desktop. Vercel should deploy from the repository's existing `main` branch.

## No dependency or database changes
This layer adds no npm dependencies, environment variables, Supabase migrations or Edge Functions. It only adds responsive presentation and keyboard/mobile navigation for the existing five staff inboxes.

## Rollback
Revert the v8.15.9 commit in GitHub Desktop. Do not remove earlier v8.15.x files or alter the existing channel workbench scripts.

## Scope / verification note
The package's fixture tests validate source contracts and responsive behavior against production-shaped markup. This does not replace the full Vite production build, GitHub Actions, live Vercel testing, authenticated provider checks or physical Android/iPhone testing.
