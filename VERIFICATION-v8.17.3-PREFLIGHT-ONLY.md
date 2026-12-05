# Verification report — v8.17.3 preflight-only fix

## Local verification

Runtime: Node.js v22.16.0

Executed the repository's v8.17.3 contract test file against the replacement preflight:

- valid package, runner and workflow contracts: PASS
- npm test command drift rejection: PASS
- missing diagnostic runner rejection: PASS
- artifact upload `always()` enforcement: PASS
- independent validation of both production workflows: PASS

Result: 5 tests passed, 0 failed.

## Live-source comparison

The current public `main` contains `tests/calloria-v8173-test-contract.test.mjs` and both workflow files invoke `tools/calloria-node-test-diagnostic-v8172.mjs`. The current preflight still only checks that the `test` script is a non-empty string and does not assert the diagnostic runner or workflow artifact contracts. This replacement preflight adds those missing assertions.

## Not verified

- The complete repository `npm test` suite.
- `npm run check` on the full repository.
- The full Vite production build and post-build artifact audit.
- Vercel deployment or live authenticated workflows.

This package intentionally does not claim those results.
