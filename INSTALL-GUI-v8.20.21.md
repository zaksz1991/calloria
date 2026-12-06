# CALLORIA v8.20.21 — GUI installation

**Target:** existing `zaksz1991/calloria` repository, branch `main`.

## Before replacing files

1. Back up the current CALLORIA folder.
2. Extract this ZIP. It is cumulative: it carries forward the v8.20.18–v8.20.20 UMD loader and diagnostic-runner changes, so those packages do not need to be installed separately.
3. In GitHub Desktop choose **Repository → Show in Explorer**.
4. Copy the extracted package contents into the existing repository root, merge folders and replace matching files. Keep `.git`, `public/assets/`, `.nvmrc`, `.npmrc`, `vercel.json`, local environment files and all unlisted source untouched.

## Files replaced

- `package.json`
- `tools/calloria-build-preflight.mjs`
- `tools/calloria-node-test-diagnostic-v8172.mjs`
- `tests/package-manifest.test.mjs`
- `tests/build-preflight-v701.test.mjs`
- `tests/npm-install-policy-v703.test.mjs`
- `tests/customer-commitments-ui-v669.test.mjs`
- `tests/promise-control-ui-v670.test.mjs`
- `tests/calloria-assessment-layout-isolation-v8180.test.mjs`
- `tests/third-person-player-v704.test.mjs`

## Files added

- `tests/helpers/calloria-preflight-fixture-v82021.mjs`
- `tests/calloria-preflight-contract-v82021.test.mjs`
- `CHANGELOG-v8.20.21.md`
- `README-v8.20.21.md`
- `VERIFICATION-v8.20.21.md`

No database migration, environment variable, secret, dependency install, Vercel project setting or production workflow permission change is required.

## After merging

Review the changed-file list in GitHub Desktop. Commit the focused update with message `CALLORIA v8.20.21 — CI and legacy contract reconciliation`, then push to `main`. The next Vercel run must pass install preflight, navigation/integration audit, the Vite build and post-build artifact audit. GitHub Actions must also pass the complete regression suite and source-check job.

The prior 8406dee test diagnostic predates v8.20.18–v8.20.20; do not use its 93 failing-file count as the post-v8.20.20 status.
