# CALLORIA Node-test diagnostic triage

**Source artifact:** `calloria-node-test-diagnostics-production-build-47603909940.zip`  
**Commit tested:** `8406dee`  
**Node:** `v22.16.0`

## Measured result

| Measure | Result |
|---|---:|
| Test files discovered | 370 |
| Files passing isolation | 277 |
| Files failing isolation | 93 |
| Aggregate assertions | 3,592 |
| Assertions passed | 2,977 |
| Assertions failed | 615 |
| Aggregate cross-file concurrency | 1 |

## Primary common failure: test-only ESM/UMD module-format mismatch

The project root declares `"type": "module"`, while several established browser engines in `public/` are classic UMD scripts. The diagnostic logs show tests using `createRequire()` or default ESM imports against those UMD modules, then receiving missing APIs such as `createInitialState`, `rankForXp`, `getAssetPaths`, `loadState` and related functions.

Fourteen test files account for **497 of 615 failed assertions (80.8%)** in this group:

- `agent-workbench-v55.test.mjs` — 27
- `billing-operations-v58.test.mjs` — 81
- `career-progression-v61.test.mjs` — 19
- `customer-journey-v54.test.mjs` — 55
- `sales-operations-v57.test.mjs` — 51
- `service-reliability-v53.test.mjs` — 38
- `voice-of-customer-v56.test.mjs` — 54
- `workforce-control-v48.test.mjs` — 15
- `performance-career-v49.test.mjs` — 18
- `knowledge-operations-v52.test.mjs` — 32
- `learning-academy-v51.test.mjs` — 36
- `people-operations-v50.test.mjs` — 35
- `office-floor-v62.test.mjs` — 18
- `office-floor-v63.test.mjs` — 18

Three further files fail during module import before normal test discovery because they default-import classic UMD modules:

- `finance-reconciliation-v59.test.mjs`
- `live-floor-v60.test.mjs`
- `office-routine-v63.test.mjs`

The v8.20.18 test loader explicitly maps the relevant classic scripts to CommonJS for Node's test runner only. It includes `public/performance-career-engine.js`, which is required by `performance-career-v49.test.mjs`, and the customer-journey test fixture. A synthetic test verifies both `createRequire()` and ESM default-import access, while a separate test confirms non-allowlisted ESM remains ESM.

## Failures not covered by the UMD repair

The diagnostic archive has **118 other failed assertions**. They include several distinct classes:

- Old package syntax-check assertions that expect direct `node --check ...` fragments after the project moved to aggregate preflight/navigation/integration audits.
- Older plugin tests importing test-only named exports that no longer exist in the active plugin modules.
- Old version labels, script order, remote asset URLs and mobile method names.
- Old build-preflight test fixtures that do not include the current required file and workflow contracts.
- Vite-transform tests that expect old source markers after renderer/plugin consolidation.
- Potential real integration issues that cannot be dismissed as stale tests without checking the active implementation.

One concrete item to investigate separately is `shift-performance-ledger-entry-v8131.test.mjs`, which reports that the expected ledger HTML entry marker is absent. That must be traced through current Vite entries/plugins before being classified as test-only drift.

## Interpretation

The UMD module-format issue is a test harness classification defect; it is not, by itself, evidence that the browser runtime engine fails. Equally, successful synthetic tests for the loader do not establish that the full suite passes. The remaining test failures require their own evidence-led triage.
