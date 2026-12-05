# Changelog — v8.17.2

- Diagnosed the missing v8.17.1 instrumentation: the two independent production workflows both still used plain `npm test` at commit `c55556e`.
- Updated both production workflow definitions to invoke the same Node diagnostics runner.
- Added `if: always()` artifact upload steps to both workflows, using the repository's existing `actions/upload-artifact@v7` convention.
- Added aggregate-first test execution: full suite runs first; individual suites are isolated only after aggregate failure.
- Added redacted aggregate/per-file logs and machine-readable/Markdown summaries.
- Added regression tests for aggregate pass, per-file failure identification, and correct instrumentation of both workflows.
- Preserved the failure gate: any aggregate test failure still fails the workflow and prevents production build/deployment checks from continuing.
