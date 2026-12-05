# GUI Installation — v8.17.1 Final Integration Diagnostics

## Package type

Targeted CI workflow overlay. It is not a full repository replacement and does not touch application runtime files.

## Files to add or replace

1. Add/replace `tools/calloria-node-test-diagnostic-v8171.mjs`.
2. Replace `.github/workflows/calloria-production-build.yml` with the package copy.

No other application files need to be changed.

## GitHub website workflow

1. Open the `zaksz1991/calloria` repository on GitHub.
2. Open `tools/`. Use **Add file → Create new file** if the diagnostic script is not present. Name it `calloria-node-test-diagnostic-v8171.mjs`, then paste the complete package copy and commit.
3. Open `.github/workflows/calloria-production-build.yml`.
4. Use **Edit**, replace the complete file contents with the package copy, and commit.
5. Open **Actions → CALLORIA production build** and inspect the new run.
6. If tests fail, download the artifact named `calloria-node-test-diagnostics-<run number>`. It contains `summary.md`, `summary.json`, and one log per test file. The failed test name and assertion are in the corresponding `.log` file.
7. Do not treat a green diagnostics step alone as a green release. The run must pass `npm run check`, `npm run build`, and the post-build artifact audit as well.

## GitHub Desktop alternative

Extract the package separately, copy the two files to their exact paths in the existing repository, inspect the changed-file list, commit and push. Preserve `.git`, all source folders, all assets and existing Supabase files.

## Rollback

Revert only the workflow/script commit from GitHub Desktop History or GitHub's commit page. The overlay has no production runtime or database side effects.
