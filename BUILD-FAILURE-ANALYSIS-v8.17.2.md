# Build failure analysis — FLOORSHIFT 3D v8.17.2

## What the live repository shows

At commit `c55556e`, the public `calloria-production-build.yml` still runs plain `npm test`, and the independent `calloria-production-gate.yml` also runs plain `npm test`. The production regression gate performs `npm run check` first, then stops on the test step before building. The production build workflow runs tests before `npm run check` and `npm run build`.

This explains why v8.17.1 did not provide the needed diagnostics: it prepared an update for only the production-build workflow and did not instrument the separate production-regression-gate workflow. The public workflow files at `c55556e` still show the original plain test commands, so the v8.17.1 diagnostic wiring is not present in the active workflow definitions visible at that commit.

## What v8.17.2 changes

Both production workflows now run the same aggregate-first diagnostic runner. The runner first executes the complete test-file set matching `package.json`'s `npm test` script. If that aggregate run fails, it runs each test file individually and captures detailed output. It then returns a failing exit status, so neither production workflow proceeds to Vite build when the aggregate test suite fails.

Both workflows upload the diagnostics directory using an `if: always()` step. Reports include the aggregate test log, per-file logs, `summary.json`, and `summary.md`. Sensitive environment values are redacted from written logs.

## What this does not claim

This package does not claim to have fixed the failing application test(s). The public Actions summary exposes failed workflow runs but does not expose complete per-step logs without an authenticated GitHub session. The exact failing test will be visible in the artifact only after v8.17.2 is committed and one of the workflows runs.
