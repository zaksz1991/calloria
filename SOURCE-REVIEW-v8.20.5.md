# CALLORIA v8.20.5 — Source Review

## Source baseline reviewed

- Public repository: `zaksz1991/calloria`
- Branch: `main`
- Observed release/commit: v8.20.1 / `3113e54`
- Review date: 6 December 2026
- Files inspected on the baseline: `package.json`, `tools/calloria-build-preflight.mjs`, both production workflow files and `tools/calloria-node-test-diagnostic-v8172.mjs`.

## Findings addressed

1. The baseline build workflow used one sequential job; the Node suite ran before `npm run check` and `npm run build`. A test failure stopped the remaining checks.
2. The baseline regression workflow also sequenced tests and build in one job.
3. The baseline diagnostic runner invoked the aggregate `node --test` command without `--test-concurrency=1`; it did sequentially isolate files after failure, but the aggregate run itself was not explicitly serial across files.
4. The preflight contract requires the same diagnostic runner path in both workflows and an always-running artifact upload step. This path is preserved.
5. The npm package contract and its test file glob are unchanged. The runner preserves `tests/*.test.mjs` plus the explicit `tests/commitment-engine-v69.test.cjs`.

## Changes reviewed in this package

- Runner now passes `--test-concurrency=1` to the aggregate Node test command.
- Failure logs and GitHub step-summary excerpts are redacted and bounded.
- Each workflow has independent test, source-check and production-build jobs.
- The final gate summarizes all three job results and returns failure unless all succeed.
- All jobs select the repository Node version from `.nvmrc`, align npm to version 11 and install dependencies using the same no-audit/no-fund command.

## Compatibility notes

- Runner filename remains `tools/calloria-node-test-diagnostic-v8172.mjs` to satisfy current `package.json`, preflight and both workflow references.
- `package.json`, Vite config, application runtime, Supabase schema and assets are not replaced.
- All original test assertions remain enabled.

## Limitation

The full repository test suite, source checks, actual Vite build, GLB output audit and GitHub Actions run cannot be verified from this CI-only overlay workspace. The true failing application test is not diagnosed by this package itself; the next Actions run should expose its exact assertion directly in the job summary.
