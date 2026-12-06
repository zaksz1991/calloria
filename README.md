# CALLORIA v8.20.10 — Recovery Chain Gate Repair

## Root cause

The deployment log shows that install preflight, navigation audit, and the main v8 integration audit now pass. Vite then starts and runs a second, older-but-still-required gate from `build/calloria-workforce-cloud-recovery-portability-v809.mjs`. That plugin invokes `tools/calloria-v812-recovery-integration-audit.mjs` during production `buildStart`.

The v8.12 audit checks the complete v8.9–v8.12 workforce recovery chain. It found five missing package script contracts:

- `verify:workforce-cloud-handover`
- `verify:workforce-cloud-handover-verification`
- `verify:workforce-cloud-handover-comparison`
- `verify:workforce-cloud-recovery-portability` (must include the v8.9 portability audit)
- `verify:workforce-cloud-recovery-bundle` (must execute the v8.12 cumulative recovery audit)

This is a separate gate from `tools/calloria-v8-integration-audit.mjs`; the earlier passing audit did not cover this older recovery-chain contract.

## Fix

Restore the exact package scripts required by `tools/calloria-v812-recovery-integration-audit.mjs` and `tools/calloria-v89-recovery-portability-audit.mjs`. Strengthen `tests/package-manifest.test.mjs` so these script contracts cannot silently disappear again.

No workflow, Vite plugin, application runtime, database schema, dependency version, or environment variable is changed.
