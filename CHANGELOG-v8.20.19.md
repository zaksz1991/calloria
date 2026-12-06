# CALLORIA v8.20.19 — UMD Diagnostic Wiring Completion

- Pins `npm test` to preload the allowlisted UMD loader before Node's serial test runner.
- Aligns install/build preflight with the exact updated test command and required UMD loader/test files.
- Makes the diagnostic runner preload the same hook for both aggregate and isolated test-file runs.
- Updates manifest contract tests and npm preflight fixture requirements.
- Adds an end-to-end diagnostic regression test proving the UMD API resolves in aggregate and isolated runs.

The change addresses the test-harness compatibility group only. It does not resolve or waive the other test-contract/source-expectation failures in the supplied 8406dee diagnostic report.
