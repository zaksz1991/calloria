# CALLORIA v8.20.4 — Public CI Failure Evidence

## Purpose

Expose actionable Node test failure evidence directly in GitHub Actions run summaries while preserving the strict production gate.

## Changes

- Adds a redacted, bounded `Failure evidence` section to the GitHub Actions job summary whenever the aggregate test suite fails.
- Includes per-file failure excerpts when isolated files fail.
- Includes aggregate-only failure output when all files pass separately but the combined suite fails.
- Limits exposed excerpt content to 12,000 characters, with each per-file excerpt limited to 2,400 characters.
- Keeps full diagnostic artifacts, JSON summaries, aggregate logs, individual test logs, serial execution and strict exit codes.
- Adds an end-to-end regression test confirming the job summary exposes the assertion output and does not disclose a synthetic secret.

## Compatibility

- Retains the workflow's existing diagnostic-runner path.
- Keeps the v8.20.2 serial test runner and v8.20.3 independent source-check/build jobs.
- No runtime dependency, Supabase migration, environment variable or Vercel setting is added.

## Limitations

This package improves visibility; it does not claim to identify or repair the existing production test failure. Full repository tests, Vite build and deployment are still unverified in this package workspace.
