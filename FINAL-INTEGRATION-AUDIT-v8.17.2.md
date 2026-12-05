# Final integration audit — v8.17.2

## Observed repository state

The public production-build workflow and the separate production-regression-gate workflow at commit `c55556e` both still called `npm test`. The prior v8.17.1 package did not instrument both active workflows, which is why the failed Actions runs continued to expose no per-file diagnostics.

## Corrected CI wiring

Both workflow files in this package call `node tools/calloria-node-test-diagnostic-v8172.mjs` and upload `calloria-test-diagnostics/` with an unconditional `if: always()` artifact step. The workflows retain their original order for package installation, source/build-contract validation, production Vite build, post-build audit and GLB output verification.

## Acceptance criteria for the next CI run

1. Both workflow runs execute the v8.17.2 diagnostic command, not plain `npm test`.
2. Each run uploads an artifact named `calloria-node-test-diagnostics-...` even when the test gate fails.
3. The artifact includes `summary.md`, `summary.json`, `aggregate-test-run.log`, and per-file `.log` outputs when isolation is needed.
4. If the aggregate tests fail, the workflow remains failed and does not proceed to `npm run build`.
5. If tests pass, the existing `npm run check`, `npm run build`, post-build audit and GLB delivery checks execute as before.
6. A green GitHub Actions build and successful Vercel deployment must be observed before claiming production build completion.

## Current status

The two runner fixtures and workflow-wiring tests pass locally. The complete application test suite has not been run in this overlay workspace. GitHub Actions after installation, the production build, Vercel deployment, live feature workflows and physical-device validation are still outstanding.
