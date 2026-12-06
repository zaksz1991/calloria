# CALLORIA v8.20.21 — CI and Legacy Contract Reconciliation (Batch 2)

## Purpose

Continue the diagnostic-led reconciliation after v8.20.20. This batch restores explicit syntax coverage for the older classic-script engines and strengthens two real preflight protections that the v8.20.17 diagnostic fixtures expected but the current guard did not enforce.

## Changes

- Expands `npm run check` with 16 explicit `node --check` commands for legacy customer-operations, workforce, supervisor and digital-workbench modules.
- Updates build preflight to enforce the exact ordered syntax matrix.
- Enforces `.npmrc` `strict-allow-scripts=true` and rejects an ignore-scripts override.
- Enforces the Vercel install, build and output-directory contract from `vercel.json`.
- Modernises the build-preflight and npm-install-policy test fixtures to derive their manifest/script baseline from the actual project instead of an incomplete pre-v8 fixture.
- Updates commitment/promise HTML tests to require engine-before-main ordering without incorrectly requiring those tags to be adjacent when bootstrap modules are present.
- Updates one assessment test to accept the current semantic release version instead of pinning the v8.18.0 label.
- Updates the v7.04 CI test to check the serial diagnostic runner, rather than a retired direct `npm test` step.
- Adds backward-compatible `Aggregate suite: PASS/FAIL` summary labels alongside the more precise `Aggregate serial suite` wording.

## Files changed

- `package.json`
- `tools/calloria-build-preflight.mjs`
- `tools/calloria-node-test-diagnostic-v8172.mjs`
- `tests/package-manifest.test.mjs`
- `tests/helpers/calloria-preflight-fixture-v82021.mjs` (new)
- `tests/build-preflight-v701.test.mjs`
- `tests/npm-install-policy-v703.test.mjs`
- `tests/customer-commitments-ui-v669.test.mjs`
- `tests/promise-control-ui-v670.test.mjs`
- `tests/calloria-assessment-layout-isolation-v8180.test.mjs`
- `tests/third-person-player-v704.test.mjs`
- `tests/calloria-preflight-contract-v82021.test.mjs` (new)

## Not changed

No browser runtime, HTML application page, CSS, 3D model, Vite plugin, database migration, Supabase function, environment secret or external runtime dependency is changed by this batch.

## Baseline boundary

This overlay is based on the supplied v8.20.20 cumulative patch plus the `8406dee` diagnostic. The diagnostic ran against v8.20.17 before v8.20.18–v8.20.20 were integrated, so historical failure counts are not represented as current counts. A fresh full GitHub Actions run is required after the overlays are integrated.
