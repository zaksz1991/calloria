# CALLORIA v8.20.2 — Serial CI Test Gate

A focused CI reliability update based on the public CALLORIA Actions failure history through commit `3113e54` (v8.20.1).

## Why this release exists

Both production workflows currently stop at the complete Node test-suite diagnostic step. The public run history shows this is not isolated to v8.20.1: the production-build workflow also reports failures on earlier v8.15.x, v8.16.x, v8.17.x, v8.18.x, and v8.19.x runs. The exact private Actions artifact contents were not available in the public view, so this package does not assert a proven failing test name or a proven root cause.

The runner now executes the same discovered Node test file set with cross-file concurrency pinned to one. If that aggregate still fails, it reruns every test file separately and writes redacted diagnostics. That distinguishes a serial aggregate failure from a specific failing test file without weakening the release gate.

## Files

- Replace `tools/calloria-node-test-diagnostic-v8172.mjs`.
- Add `tests/calloria-ci-serial-test-gate-v8202.test.mjs`.
- Add the release documentation in `docs/` and at the package root.

## Behaviour

- Keeps the existing diagnostic runner path, so the current workflows and build-preflight path contract remain unchanged.
- Keeps the exact Node test file discovery contract: sorted `tests/*.test.mjs`, followed by `tests/commitment-engine-v69.test.cjs`.
- Runs the aggregate suite with `--test-concurrency=1`.
- Keeps a non-zero exit code when the serial aggregate fails.
- On failure, reruns each file in isolation and records the file, exit status, timeout, and redacted failure excerpt.
- Always writes `summary.md`, `summary.json`, and `aggregate-test-run.log`, including on success. Existing workflow `if: always()` artifact-upload steps therefore have a diagnostic folder in both cases.

No application runtime code, Vite plugin, database schema, Supabase function, environment variable, external dependency, asset or deployment configuration is changed.

## Verification boundary

The new runner was exercised against synthetic passing and failing test fixtures under Node 22.16.0. The three new regression tests passed. The complete repository Node suite, Vite production build, browser/device acceptance and Vercel deployment have not been run by this package preparation environment. A green GitHub Actions run after merging is required to confirm that serial execution resolves the current blocker.
