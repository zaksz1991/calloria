# FLOORSHIFT 3D / CALLORIA v8.13.2 — GUI Installation

**Target repository:** `zaksz1991/calloria`  
**Branch:** `main`  
**Production site:** `https://calloria.vercel.app`  
**Upgrade type:** Targeted source overlay; not a complete repository replacement.

## Why this upgrade is required

The latest supplied Vercel log for commit `83a0e2b` shows that Vite compilation succeeds but the post-build artifact audit fails because `index.html` still points to `/js/shift-performance-ledger-v813.mjs`, while that file is not emitted at `dist/js/shift-performance-ledger-v813.mjs`.

v8.13.2 removes the standalone HTML reference and makes the ledger UI a static import of `js/main.js`. This places the ledger module and its CSS dependency in Vite's normal import graph.

## Files to replace/add

Replace these existing project files:

1. `index.html`
2. `build/calloria-shift-performance-ledger-v813.mjs`
3. `tests/shift-performance-ledger-plugin-v813.test.mjs`

Add this new file:

4. `tests/shift-performance-ledger-entry-v8132.test.mjs`

The package also contains its changelog, verification record and this installation guide. Do not copy documentation into source-code directories.

## Install using GitHub Desktop and File Explorer

1. Back up the current local `calloria` repository folder.
2. Extract `FLOORSHIFT_3D_v8.13.2_Ledger_Module_Bundling_Repair.zip` in File Explorer.
3. Open the existing `zaksz1991/calloria` repository in GitHub Desktop.
4. Select **Repository → Show in Explorer**.
5. Copy the extracted `index.html`, `build` and `tests` contents into the existing repository root. Allow only the three named files to be replaced and the one named test to be added.
6. Keep the hidden `.git` folder. Preserve all unlisted project files, all of `public/`, all GLB assets, all other `js/`, `styles/`, `build/`, `tools/`, `supabase/` and workflow files.
7. Do not replace `vite.config.js`, `package.json`, `vercel.json`, `.nvmrc`, the ledger engine, the ledger UI module or the ledger CSS. They are unchanged by this patch.
8. In GitHub Desktop, review the file list. It should show the three replacements and one new test, plus any documentation files you choose to keep in the repository.
9. Commit with: `FLOORSHIFT 3D v8.13.2 — ledger module bundling repair`.
10. Push to `main` and inspect the resulting Vercel deployment. Do not treat the upgrade as deployed until the complete Vercel build and deployment succeed.

## Required build acceptance

The next Vercel build must demonstrate all of the following:

1. The existing preinstall and prebuild audits pass.
2. The existing cumulative v8.9–v8.12 regression suite passes.
3. Vite compiles the main application and the imported shift ledger module.
4. Built `dist/index.html` no longer contains `/js/shift-performance-ledger-v813.mjs` as a raw local URL.
5. The emitted main application JavaScript contains the bundled ledger module behavior, and the ledger CSS is emitted or included through Vite's CSS output.
6. `npm run postbuild` / `tools/calloria-build-artifact-audit.mjs` passes with zero missing local HTML references.
7. Vercel reports a successful production deployment.

## Runtime acceptance after successful deployment

1. Open the deployed game in a fresh browser session.
2. Complete the recruitment/employment entry flow or load an existing hired profile.
3. Start an employed agent shift.
4. Confirm the SHIFT EVIDENCE control appears after shift start.
5. Complete one inbound call and save its CRM case. Confirm the evidence ledger increments.
6. Complete one outbound campaign attempt and one digital case. Confirm the relevant counters and timeline events update.
7. End the shift. Confirm the ledger records closure and displays the shift summary.
8. Export the report and confirm it contains allow-listed operational evidence only, not customer names, contact details, transcripts, free-text notes or raw case references.
9. Repeat at desktop and mobile viewports.

## Configuration and data boundary

- No Supabase migration is required.
- No Edge Function deployment is required.
- No new environment variable or secret is required.
- No external telephony provider is connected by this change.
- The ledger remains a local simulated-work evidence feature, not an official employer, payroll or HR record.
