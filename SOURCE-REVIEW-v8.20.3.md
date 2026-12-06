# CALLORIA v8.20.3 — Source Review

## Source baseline

Public CALLORIA `main` was inspected at commit `3113e54` (v8.20.1). The current package manifest confirms:

- Node engine: `22.x`.
- `npm test`: `node --test tests/*.test.mjs tests/commitment-engine-v69.test.cjs`.
- `npm run check`: manifest, navigation-integrity and v8-integration audits.
- `npm run build`: Vite build with existing prebuild and postbuild lifecycle hooks.

The two current GitHub Actions workflows were inspected. Each previously executed the test suite before the build in a single job. A failed test command therefore prevented the later source-check/build steps from producing evidence.

## Changes

Both workflows now define three independent jobs: `node-tests`, `source-check` and `production-build`. The `production-build` job does not declare a dependency on `node-tests`. A final `release-gate` job runs with `if: always()` and records all three job results.

The regression workflow preserves required HTML and GLB output checks. Both workflows upload successful `dist/` output for inspection. Node test diagnostics continue to upload even when tests fail.

## Runner

The diagnostic runner keeps its existing required path. It executes the exact package test file set with Node's `--test-concurrency=1` option, retains strict exit status, and performs per-file isolation after an aggregate failure. Environment-derived secrets, bearer tokens and credential-like assignments are redacted before logs and summaries are written.

## Scope limit

The complete repository source tree was not available as a local checkout in this package workspace. This is why no claim is made that full `npm test`, `npm run check`, the Vite build, or GLB copy checks passed against the entire application.
