# CALLORIA v8.20.4 — Public CI Failure Evidence

This is a cumulative CI source overlay based on the v8.20.3 independent-build-gate package.

## Purpose

Make the actual failing assertion visible directly in the GitHub Actions job summary, rather than requiring the user to locate and download a private or hard-to-open diagnostic artifact first.

## What changed

- Adds redacted failure excerpts from each failing test file to `GITHUB_STEP_SUMMARY`.
- If every file passes independently but the combined suite fails, exposes a bounded excerpt from the aggregate run.
- Caps the public summary's diagnostic excerpt content at 12,000 characters.
- Preserves the full redacted logs, JSON summary, strict non-zero exit status, serial file concurrency and per-file isolation.
- Does not skip tests, weaken assertions, change application runtime code, or mark a failed suite as successful.

## Files

See `INSTALL-GUI-v8.20.4.md` for exact replacement/addition paths and GUI installation steps.
