# v8.13.3 GUI Installation — Mobile Camera Contract Repair

**Repository:** `zaksz1991/calloria`  
**Branch:** `main`  
**Production site:** `https://calloria.vercel.app`

## Prerequisite

This is a follow-on overlay to the v8.13.2 Shift Evidence Ledger Module Bundling Repair. Apply and verify v8.13.2 first. The user-provided Vercel log was generated before v8.13.2 was applied, so it cannot establish whether that build repair has succeeded.

## Files

- Replace `build/calloria-mobile-responsive-repair-v6-10.mjs`.
- Add `tests/mobile-native-first-person-compat-v8133.test.mjs`.

No other files are replaced. Preserve `.git`, `public/assets/`, GLB models, Supabase configuration, Vercel configuration and every unlisted source file.

## GitHub Desktop / File Explorer

1. Back up the existing local repository folder.
2. Extract this package.
3. In GitHub Desktop, choose **Repository → Show in Explorer**.
4. Copy the package's `build` and `tests` folders into the existing repository root. Allow the named plugin file to be replaced; add the new test file.
5. Confirm `vite.config.js` still imports `calloriaMobileResponsiveRepairPlugin` from `./build/calloria-mobile-responsive-repair-v6-10.mjs`. No Vite registration change is required.
6. Review the changed files. Only the two files described above should be changed/added by this package.
7. Commit as `CALLORIA v8.13.3 — native mobile camera contract` and push to `main`.
8. Inspect the Vercel deployment log. Do not consider it deployed until dependency install, all prebuild checks, Vite build and post-build artifact audit succeed.

## Acceptance checks

1. Confirm the Vercel build no longer emits the old misleading message that the native first-person controller is preventing the mobile player mesh from rendering.
2. On a touch device, confirm first-person camera controls remain available and no oversized player body is loaded into the camera view.
3. On desktop, confirm the existing optional GLB player-avatar path is unchanged by this mobile plugin repair.
4. Confirm recruitment/application, assessment, offer, hired-player progression, 3D navigation and workstation entry still function.
5. Check the shift ledger bundling repair separately; this package does not modify the v8.13.2 ledger module integration.

## No backend changes

No Supabase migration, Edge Function, secret, environment variable, external API or provider setup is required.
