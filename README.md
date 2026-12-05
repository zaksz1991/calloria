# FLOORSHIFT 3D v8.17.2 — CI Diagnostics for Both Production Workflows

This is a targeted CI-only overlay for `zaksz1991/calloria`. It corrects an integration gap in v8.17.1: the earlier diagnostic workflow changed only `calloria-production-build.yml`, while the separate `calloria-production-gate.yml` continued to run plain `npm test`. GitHub Actions therefore continued to fail in the uninstrumented regression workflow.

The current repository at commit `c55556e` has two independent production checks. Both live workflow files still contain plain `npm test`; the earlier v8.17.1 overlay changed only one workflow and missed the regression gate. Both now call the same aggregate-first diagnostic runner and upload its diagnostic folder even when the tests fail.

## Runtime behavior

1. Discover the same top-level Node test files matched by `npm test` in `package.json`.
2. Run the complete test set together first. The aggregate result remains authoritative.
3. On aggregate failure, re-run each file in isolation and capture its spec-reporter output.
4. Write `aggregate-test-run.log`, per-file logs, `summary.json` and `summary.md`.
5. Redact known secret environment values before writing diagnostic logs.
6. Return non-zero whenever the aggregate suite fails. Neither workflow proceeds to build after a failed test step.

The two workflows upload `calloria-test-diagnostics/` as a GitHub Actions artifact even when the test step fails. The build, manifest checks, and GLB delivery checks remain in their original sequence and are not skipped or weakened.

## Scope

Only these five repository paths are added/replaced:

- `.github/workflows/calloria-production-build.yml`
- `.github/workflows/calloria-production-gate.yml`
- `tools/calloria-node-test-diagnostic-v8172.mjs`
- `tests/calloria-node-test-diagnostic-v8172.test.mjs`
- `tests/fixtures/diagnostic-v8172/` (four small fixtures, including the explicitly named CJS suite in package.json)

No `vite.config.js`, app runtime source, Supabase, Vercel variables, GLB model, or production business logic changes are included.
