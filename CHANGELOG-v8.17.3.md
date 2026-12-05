# FLOORSHIFT / CALLORIA v8.17.3 — Final CI Contract Guard

## Purpose

Tighten the existing v8.17.2 diagnostic integration so that the production preflight verifies the test command, diagnostic runner, and both production GitHub Actions workflows as one contract.

## Changes

- Locks `package.json` `scripts.test` to the exact test-file pattern that the v8.17.2 diagnostic runner is designed to execute.
- Requires the diagnostic runner during the install/build preflight.
- Requires both production workflows to call the diagnostic runner.
- Requires both workflows to upload `calloria-test-diagnostics/` using an `always()` artifact step.
- Keeps test failures blocking; no tests are skipped, quarantined, retried-as-success, or marked optional.
- Adds fixture-based regression tests for valid configuration and each newly enforced failure condition.

## Scope

This is a CI/build-contract guard only. It does not change application features, Vite plugins, Supabase functions, authentication, or production data.
