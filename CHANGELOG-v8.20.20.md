# CALLORIA v8.20.20 — Legacy Test-Contract Reconciliation (Batch 1)

## Purpose

Consolidate the pending v8.20.18/v8.20.19 Node UMD test-harness repair and reconcile the next identifiable batch of outdated test expectations with the current production source.

## Included test-harness repair

- Preloads `tests/helpers/calloria-public-umd-loader-v82018.mjs` before Node's test runner.
- Applies the same loader to aggregate serial execution and per-file diagnostic reruns.
- Retains a strict non-zero exit code when tests fail.
- Keeps modern ES modules outside the explicit compatibility allowlist as native ESM.

## Test contracts reconciled

The following 18 test files are updated to test current source ownership, plugin names, runtime behaviour, and UI contracts rather than retired helper exports or earlier synthetic fixture shapes:

1. `tests/calloria-cc0-lobby-greenery.test.mjs`
2. `tests/calloria-glazed-department-partitions.test.mjs`
3. `tests/calloria-glb-optimization-workflow-safety-v82015.test.mjs`
4. `tests/calloria-glb-staff-runtime.test.mjs`
5. `tests/calloria-in-world-workstation.test.mjs`
6. `tests/calloria-mobile-responsive-repair-v6-10.test.mjs`
7. `tests/calloria-third-person-current-world-v685.test.mjs`
8. `tests/calloria-v611-mobile-interaction.test.mjs`
9. `tests/shift-performance-ledger-entry-v8131.test.mjs`
10. `tests/third-person-player-activation.test.mjs`
11. `tests/third-person-player-v704.test.mjs`
12. `tests/third-person-player.test.mjs`
13. `tests/calloria-cc0-office-lobby.test.mjs`
14. `tests/calloria-ergonomic-office-chairs.test.mjs`
15. `tests/calloria-first-shift-activation.test.mjs`
16. `tests/calloria-glb-first-world.test.mjs`
17. `tests/calloria-glb-workstation-coverage.test.mjs`
18. `tests/calloria-mobile-first-integration-v8141.test.mjs`

The first 12 update current API/ownership and runtime expectations. The additional six retain applicable transform/configuration checks and move assertions to the policy modules or runtime anchors which currently own those responsibilities.

## Not changed

- Browser runtime source, Vite plugin implementation, pages, database migrations, Supabase functions and assets.
- The original tests' requirement to fail on actual runtime or integration defects.
- The full test suite's strict exit behaviour.

## Status

This is a test-harness and legacy-test-contract batch, not proof that the complete regression suite is green. The supplied 8406dee diagnostic predates this overlay. A fresh full-suite diagnostic is required after integration.
