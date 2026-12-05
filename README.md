# FLOORSHIFT 3D v8.17.3 — Preflight-only integration fix

This is a one-file correction for the current `main` branch.

The current repository already contains `tests/calloria-v8173-test-contract.test.mjs` and both production workflows already call `tools/calloria-node-test-diagnostic-v8172.mjs`. However, `tools/calloria-build-preflight.mjs` on `main` is still the older version and does not enforce the contracts covered by that regression test.

## Apply

Replace only:

`tools/calloria-build-preflight.mjs`

Do not re-add or overwrite the existing v8.17.3 test file. Do not modify either workflow, `package.json`, Vite configuration, app source, Supabase files, migrations, or assets.

## Verification boundary

The replacement preflight passed all five v8.17.3 test cases under Node 22.16.0. This is an isolated test of the preflight contract; it is not the complete repository test suite, full Vite build, or deployment verification.
