# FLOORSHIFT 3D / CALLORIA v8.15.0 — GUI installation

**Repository:** `zaksz1991/calloria`  
**Branch:** `main`  
**Production:** `https://calloria.vercel.app`  
**Package type:** cumulative targeted overlay, not a full repository replacement.

## Install with File Explorer and GitHub Desktop

1. Back up the current repository folder.
2. Keep its hidden `.git` directory and GitHub Desktop repository connection.
3. Preserve `public/assets/`, GLB models, Supabase folders, environment files, all HTML pages and all source files not listed in this package.
4. Extract this ZIP. Copy its contents—not the outer folder—into the existing `zaksz1991/calloria` repository root.
5. Replace the root `vite.config.js` with the included complete configuration. It carries forward v8.14.4 and adds the v8.15 Agent Desk plugin after the integration gate, shared mobile layer and assessment layer.
6. Add the new build plugin: `build/calloria-agent-desk-mobile-v8150.mjs`.
7. Add the Agent Desk-only assets:
   - `public/calloria-agent-desk-mobile-v8150.css`
   - `public/calloria-agent-desk-mobile-v8150.js`
8. Retain the cumulative shared and assessment assets already included in this package:
   - `build/calloria-mobile-first-rebuild-v814.mjs`
   - `public/calloria-mobile-first-v814.css`
   - `public/calloria-mobile-first-v814.js`
   - `build/calloria-assessment-mobile-v8144.mjs`
   - `public/calloria-assessment-mobile-v8144.css`
9. Add the supplied `tests/`, `docs/`, `evidence/`, changelog and verification files. Do not delete unrelated project files.
10. In GitHub Desktop, inspect the changed-file list. Commit only after confirming no existing assets, secrets, migrations or source files were unintentionally removed.

## What this release changes

The new plugin injects the CSS and small focus-navigation runtime into `agent-desk.html` only. On phones and tablets, the queue becomes a horizontal swipe strip. Selecting an item promotes the work-item panel above the queue and exposes a return-to-queue button. Metadata, work controls, after-contact work, activity history and the catalogue reference are arranged for a narrow viewport.

The shared mobile layer and recruitment assessment layer are retained from v8.14.4. The package therefore remains cumulative for those existing integrations.

## What this release does not change

- No Supabase migration, Edge Function deployment, database schema, secret or environment variable.
- No new npm dependency.
- No change to staff sign-in, permission checks, queue filtering/sorting, item ownership, status transition, SLA, CRM or case reference, wrap-up validation, audit events or catalogue logic.
- No live telephone call, external email, WhatsApp, social or chat sending is added.
- No change to the main recruitment assessment scoring or career progression.

## Post-merge acceptance

1. Deploy a preview and open Agent Desk on a phone-sized viewport.
2. Sign in with a test staff account that has a valid Agent Desk permission map.
3. Confirm the queue appears as a horizontal swipe strip and all three filters are usable.
4. Select a queue item. Confirm the interaction panel moves above the queue and scrolls into view.
5. Use “Back to interaction queue” and select a different item.
6. Test permitted ownership and workflow actions: claim, start, hold, resume, after-contact work and escalation. Actual action availability remains controlled by existing permissions and server responses.
7. Test wrap-up validation and submit using a synthetic/non-sensitive work item.
8. Search the RuffNeck catalogue and confirm knowledge cards and quick links remain available.
9. Test 320, 360, 390 and 430 portrait widths, 844×390 landscape, tablet and desktop.
10. Repeat on a physical Android phone and iPhone.
11. Confirm GitHub Actions and the Vercel deployment report success; then inspect the deployed Agent Desk route. A fixture pass is not proof of a successful deployment.

## Verification boundary

Node tests validate plugin contracts and source integration. Chromium tests use a synthetic fixture built from the current Agent Desk HTML/renderer class names and styles. They do not sign into Supabase or call the deployed Edge Function. The complete repository production build, GitHub Actions, Vercel deployment, live-route validation and physical-device testing remain separate acceptance steps.
