# FLOORSHIFT 3D v8.17.5 — CI Summary Evidence

## Purpose

Fixes the v8.17.4 gap: the existing diagnostic regression test expects the failing assertion excerpt to appear in `GITHUB_STEP_SUMMARY`, but the repository's current v8.17.2 runner only writes the file names and per-file links there. The full excerpt was printed to the console and stored in artifacts, not included in the job summary.

## Replace one file

`tools/calloria-node-test-diagnostic-v8172.mjs`

The filename is intentionally unchanged because both production workflows invoke that path. No workflow YAML changes are included.

## Behaviour preserved

- Aggregate test suite runs first.
- Per-file isolation runs only after aggregate failure.
- Any aggregate failure remains a non-zero exit status.
- No tests are skipped, muted, quarantined, or treated as successful.
- Full raw stdout/stderr remains available in the diagnostic artifact after secret redaction.
- Aggregate-only failures are reported separately from per-file failures.

## New behaviour

The GitHub Actions job summary now includes short, redacted excerpts from failed test files. Summary output is bounded to avoid flooding the Actions page. Full output remains in per-file log artifacts.

## Tests

The package includes the repository's existing v8.17.4 public-summary regression test as a test file, plus new additional regression coverage for cross-file aggregate-only failure and bounded output. The v8.17.4 regression test already exists in `main`; do not add a duplicate if it is still present.
