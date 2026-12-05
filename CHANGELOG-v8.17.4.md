# v8.17.4 — Public CI diagnostic summaries

- Keeps the v8.17.2 aggregate-first test gate and per-file isolation behavior.
- Publishes failing test file names and redacted failure excerpts directly into `GITHUB_STEP_SUMMARY`.
- Shows aggregate-only failure excerpts when every file passes in isolation.
- Ensures early discovery failures (missing tests directory or missing required CJS test) are also written to the job summary.
- Preserves non-zero exit status for every aggregate test failure.
- Adds regression tests for failure visibility, passing runs, and secret redaction.
