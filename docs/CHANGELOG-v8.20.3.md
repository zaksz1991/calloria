# CALLORIA v8.20.3 — Independent Production Build Gate

## Changes

- Split full Node tests, source checks and production build into independent GitHub Actions jobs in both production workflows.
- Build jobs no longer depend on test-suite success; a failed test run does not suppress Vite build evidence.
- Kept the full Node test suite strict and serial across test files.
- Retained per-file failure isolation and redacted diagnostic artefacts.
- Added an explicit final release-gate summary listing each independent job result.
- Uploaded successful `dist/` output as a short-retention artifact for inspection.
- Preserved the regression workflow's required GLB output checks.

## Compatibility

- Preserves `tools/calloria-node-test-diagnostic-v8172.mjs`, the path required by build preflight and both workflows.
- Preserves `npm test`, `npm run check`, and `npm run build` contracts.
- Uses the repository's `.nvmrc` Node 22 pin.

## Known limitation

This release does not identify or fix the existing failing Node test assertion. It ensures that the production build is evaluated independently while the test failure remains visible and blocking.
