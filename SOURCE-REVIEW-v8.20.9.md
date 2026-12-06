# Source review — CALLORIA v8.20.9

## Evidence

The supplied Vercel log for commit `757e5b3` records:
- install preflight passed;
- npm installed successfully with zero reported vulnerabilities;
- build preflight passed;
- navigation integrity audit passed (20 pages, 17 home views, 224 local references);
- v8 integration audit failed with two explicit package.json contract messages.

The public audit source at `tools/calloria-v8-integration-audit.mjs` defines these exact values:

`verify:workforce-cloud-history`:
`node --test tests/workforce-trend-cloud-sync-v801.test.mjs tests/workforce-trend-cloud-sync-v801-ui.test.mjs tests/workforce-trend-cloud-sync-v801-contract.test.mjs tests/workforce-trend-cloud-sync-v802.test.mjs tests/workforce-trend-cloud-sync-v803.test.mjs tests/workforce-trend-backup-v805.test.mjs`

`verify:workforce-cloud-health`:
`node --test tests/workforce-trend-cloud-health-v806.test.mjs`

## Changes

- Added both missing exact script entries to `package.json`.
- Extended the package manifest regression test so these contracts are checked locally before deployment.

## Safety

No test is removed, skipped or weakened. No dependency versions or lifecycle approvals are changed. The two commands reference existing regression test files that the integration audit already requires in the repository.
