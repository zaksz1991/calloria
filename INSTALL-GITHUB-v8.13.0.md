# Installation — FLOORSHIFT 3D / CALLORIA v8.13.0

**Upgrade:** Shift Work Evidence Ledger + CI Node Runtime Alignment  
**Repository:** `zaksz1991/calloria`  
**Branch:** `main`  
**Production project:** `https://calloria.vercel.app`

## Package type

This is an updated-files overlay based on the publicly visible `main` source inspected for this release. It is not a full repository replacement and must not be extracted over the repository as a new project. Preserve all unlisted files, `.git`, `public/assets/`, GLB models, Supabase configuration, local environment files and Vercel configuration.

The overlay also carries the v8.12.4 CI changes because those workflow fixes were not present in the public `main` workflow files at the time this package was prepared. Applying this package therefore does not require a separate v8.12.4 merge first.

## Files to replace

- `vite.config.js` — current public configuration plus one ledger plugin registration.
- `.github/workflows/calloria-production-gate.yml` — use `.nvmrc` (Node 22.16.0) instead of hard-coded Node 24.
- `.github/workflows/calloria-production-build.yml` — align the setup-node action and repository runtime pin.

## Files to add

- `build/calloria-shift-performance-ledger-v813.mjs`
- `js/shift-performance-ledger-engine-v813.js`
- `js/shift-performance-ledger-v813.mjs`
- `styles/shift-performance-ledger-v813.css`
- `tests/shift-performance-ledger-v813.test.mjs`
- `tests/shift-performance-ledger-plugin-v813.test.mjs`
- `tests/ci-runtime-alignment-v8124.test.mjs`
- `CHANGELOG-v8.13.0.md`
- `INSTALL-GITHUB-v8.13.0.md`
- `VERIFICATION-v8.13.0.md`

## GUI installation using GitHub Desktop and File Explorer

1. Back up the current local `calloria` repository folder.
2. Open the existing repository in GitHub Desktop and choose **Repository → Show in Explorer**.
3. Extract this ZIP into a separate folder. Copy only the listed files/folders into the existing repository root. Do not replace or delete any unlisted files.
4. Replace the three listed existing files. Add the new files. Preserve the hidden `.git` directory and all existing project assets.
5. Review the changed-file list. It should show three replacements and ten additions. Do not commit if unrelated files appear deleted or replaced.
6. Commit with: `CALLORIA v8.13.0 — shift work evidence ledger`.
7. Push to `main` only after reviewing the diff.

No package dependency, package script, database migration, Edge Function, secret, Supabase setting, or Vercel environment variable is added. The existing `npm test` script already includes `tests/*.test.mjs`, so the new tests are included automatically.

## CI and build verification after push

Confirm both workflows install using the repository Node pin (`.nvmrc` = 22.16.0), then run:

1. `npm run check`
2. `npm test`
3. `npm run build`
4. Confirm the post-build artifact audit passes.
5. Confirm the production regression workflow finds the required GLB files in `dist/assets/models`.
6. Confirm Vercel reports a successful deployment before treating the change as live.

## In-game acceptance checks

1. Open CALLORIA and use an existing hired profile, or complete recruitment and accept the employment offer.
2. Start an actual working shift. Confirm the small **SHIFT EVIDENCE** control appears. It must not appear during the recruitment assessment.
3. Open an inbound voice contact, complete the conversation and save its case. Confirm the inbound connection and case record appear in the report.
4. Complete one outbound campaign attempt. Confirm the attempt appears separately from inbound voice work. A no-answer attempt must not count as an answered conversation or resolved case.
5. Complete an email, live-chat or social interaction. Confirm it appears under digital work.
6. Confirm resolved, escalated, callback and review-needed outcomes are counted according to the saved disposition. Confirm average QA only uses actual numeric QA scores.
7. End the shift with no active interactions. Confirm the report changes to **SHIFT CLOSED** and records adherence.
8. Export the report. Inspect the JSON and confirm it contains no customer names, phone numbers, transcripts, free-text notes or raw case/contact references.
9. Reload the page during a shift and confirm the local ledger survives. Check desktop and phone layouts; ensure the collapsed control does not block movement, touch controls or the operational panel.
10. Confirm existing call flows, digital concurrency, CRM records, queue routing, supervisor controls, career XP and promotions remain unchanged.

## Data and privacy boundary

The shift report is saved in browser local storage on that device. It is not cloud-synchronised and does not represent official HR, payroll or employer data. The export contains allow-listed operational event metadata and aggregate counts only. Clearing browser site data can remove the local report.

## Deployment status

Pushing the files triggers the configured GitHub/Vercel workflows only if the existing integration is active. Do not treat the package as deployed until GitHub Actions and Vercel both report success.
