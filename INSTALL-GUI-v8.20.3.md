# Install CALLORIA v8.20.3 — GUI instructions

This is a cumulative CI overlay based on the currently public v8.20.1 source baseline. It also includes the serial diagnostic runner and its tests from v8.20.2, so v8.20.2 does not need to be applied separately.

## Files to replace

- `.github/workflows/calloria-production-build.yml`
- `.github/workflows/calloria-production-gate.yml`
- `tools/calloria-node-test-diagnostic-v8172.mjs`

## Files to add

- `tests/calloria-ci-serial-test-gate-v8202.test.mjs`
- `tests/calloria-independent-build-gate-v8203.test.mjs`
- `docs/CHANGELOG-v8.20.3.md`
- `README.md`
- `INSTALL-GUI-v8.20.3.md`
- `SOURCE-REVIEW-v8.20.3.md`
- `VERIFICATION-v8.20.3.md`
- `TEST-RESULTS-v8.20.3.txt`
- `SHA256-SOURCES-v8.20.3.txt`

## Install using File Explorer and GitHub Desktop

1. Back up the existing CALLORIA working folder.
2. Open the existing CALLORIA repository in GitHub Desktop.
3. Choose **Repository → Show in Explorer**.
4. Extract this ZIP and merge its contents into the existing repository root. Keep `.git`, `.env` files, `public/assets/`, GLB models and every file not listed above.
5. Allow only the three listed source files to be replaced. Add the listed tests and documentation files.
6. Review the changed-file list. It should contain three replacements and nine additions.
7. Commit with: `CALLORIA v8.20.3 — run production build independently of tests`.
8. Push only after reviewing the changed files.

## Expected GitHub Actions behaviour

Each workflow shows independent `node-tests`, `source-check` and `production-build` jobs. Even when the Node suite fails, the production-build job should still run. The workflow remains red until all three gates pass. Successful builds upload `dist/` as a short-retention artifact; test diagnostics are uploaded even when tests fail.

No Vercel setting, Supabase migration, secret, environment variable or npm dependency change is required.
