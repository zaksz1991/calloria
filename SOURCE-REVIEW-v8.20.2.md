# CALLORIA v8.20.2 — Source review

## Basis

Public source inspected at CALLORIA commit `3113e54` (v8.20.1):

- `package.json` uses `node --test tests/*.test.mjs tests/commitment-engine-v69.test.cjs`.
- Both production workflows call `tools/calloria-node-test-diagnostic-v8172.mjs` and upload `calloria-test-diagnostics/` with `if: always()`.
- `tools/calloria-build-preflight.mjs` pins the diagnostic runner path and checks that both workflows use it.

## Compatibility decision

The runner pathname is retained exactly. This avoids unnecessary changes to the package preflight, both workflow files and package manifest.

## Runner review

- Uses the same test discovery order as the package test script.
- Uses Node's supported `--test-concurrency=1` option for cross-file serial execution.
- Keeps the aggregate gate strict.
- Runs file-level isolation only when the aggregate fails.
- Preserves the 10-minute aggregate and 2-minute per-file defaults, both configurable through the existing timeout environment variables.
- Redacts process environment values whose variable names indicate secrets, tokens, passwords, API keys or private keys, plus bearer tokens and credential-like assignments.
- Emits both human-readable and machine-readable reports.
- Keeps diagnostics inside the repository workspace as required by the existing workflow artifact path.

## Hashes

The source checksums are recorded in `SHA256-SOURCES-v8.20.2.txt`.
