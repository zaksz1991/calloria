# Install CALLORIA v8.20.5 — GUI instructions

## Package type

Cumulative CI overlay based on the public `main` source at v8.20.1 / commit `3113e54` (checked 6 December 2026). This package consolidates the pending CI changes from v8.20.2, v8.20.3 and v8.20.4. Install this package once rather than merging those earlier CI packages separately.

## Replace these existing files

- `.github/workflows/calloria-production-build.yml`
- `.github/workflows/calloria-production-gate.yml`
- `tools/calloria-node-test-diagnostic-v8172.mjs`

## Add these files

- `tests/calloria-ci-serial-test-gate-v8202.test.mjs`
- `tests/calloria-independent-build-gate-v8203.test.mjs`
- `tests/calloria-public-ci-failure-evidence-v8204.test.mjs`
- `tests/calloria-ci-release-readiness-v8205.test.mjs`
- `docs/CHANGELOG-v8.20.5.md`
- `README.md`
- `SOURCE-REVIEW-v8.20.5.md`
- `VERIFICATION-v8.20.5.md`
- `TEST-RESULTS-v8.20.5.txt`
- `SHA256-SOURCES-v8.20.5.txt`

## File Explorer / GitHub Desktop

1. Back up the existing CALLORIA working folder.
2. Open the existing CALLORIA project in GitHub Desktop and choose **Repository → Show in Explorer**.
3. Extract this ZIP and merge its contents into the existing repository root.
4. Keep `.git`, `.env` files, `public/assets/`, all GLB models, all unlisted application source and existing Supabase configuration.
5. Replace only the three existing files listed above. Add only the new files listed above. Do not delete the previous game or application modules.
6. Review the complete changed-file list. This package should show three replacements and ten additions.
7. Commit with: `CALLORIA v8.20.5 — consolidate serial CI and release gates`.
8. Push through the existing GitHub Desktop workflow.

## Acceptance after push

Both GitHub Actions workflows should execute three independent jobs: `node-tests`, `source-check` and `production-build`. The final `release-gate` job must remain red if any required job fails. Open the `node-tests` job summary for the failing filename/assertion excerpt; download the diagnostics artifact for the complete redacted logs.

A successful workflow requires all three checks to pass. No step marks a failed test as successful and no test is skipped.

## External changes

No new npm package, database migration, Supabase Edge Function, environment variable, Vercel setting or model upload is required.
