# CALLORIA v8.20.20 — Legacy Test-Contract Reconciliation (Batch 1)

This is a cumulative source overlay. It combines the v8.20.18 UMD compatibility loader and v8.20.19 diagnostic wiring with a first batch of test updates aligned to the current CALLORIA runtime, Vite plugins and policy modules.

It does not include the complete application source tree and must be merged into the existing CALLORIA repository.

## Included

- UMD compatibility preload for allowlisted classic browser scripts under Node.js 22.
- Consistent loader use in aggregate and isolated diagnostic runs.
- Serial test execution with diagnostics retained.
- Updates to 18 legacy test files whose expectations were identified as stale against current source contracts.
- No skipped tests, disabled assertions, runtime engine replacement, database migration or new dependency.

## Verification boundary

The two loader/diagnostic self-tests pass in this package workspace (3 assertions/tests). All included JavaScript/MJS files pass syntax checks and `package.json` parses. The complete 370-file application suite and Vite production build were not run here because this overlay workspace does not contain the full CALLORIA repository. A new GitHub Actions run is required to measure the result after integration.
