# CALLORIA v8.20.2 — CI Test Isolation

## Purpose

Investigate and contain the long-running production CI failure at the complete Node test-suite step.

## Evidence

The public GitHub Actions run history shows failure statuses on production-build and regression-gate runs across several earlier releases as well as v8.20.1. The public v8.20.1 build run specifically identifies the diagnostic Node test-suite step as the failed step. The detailed artifact is not available from the unauthenticated public page, so the exact failing assertion remains unconfirmed.

## Changes

- Pins cross-file Node test concurrency to one in the production diagnostic runner.
- Retains the same sorted `.test.mjs` test-file set and explicit CJS test file.
- Retains strict failure behaviour; the gate still exits non-zero if the serial aggregate suite fails.
- Runs individual test files after an aggregate failure and stores redacted logs.
- Always emits a Markdown summary, JSON summary and aggregate log for artifact upload.
- Adds regression tests for serial pass, isolated failure, diagnostic files and secret redaction.

## Not changed

No CALLORIA gameplay, UI, API, database, Supabase, asset, Vite or deployment logic is modified.

## Acceptance criterion

Both existing GitHub Actions workflows must proceed beyond the complete Node test-suite step. A serial-suite pass is only the first requirement; the integration checks, Vite production build, post-build asset audit and deployment acceptance still need to pass.
