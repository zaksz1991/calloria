# Legacy Test Contract Map — v8.20.20 Batch 1

| Test file | Contract reconciled | Current source of truth
|---|---|---|
| calloria-cc0-lobby-greenery.test.mjs | Greenery plugin compatibility hooks are no-op transforms; runtime ownership remains in the dedicated integration | `build/` plugin and `js/cc0-lobby-greenery-integration.js` |
| calloria-glazed-department-partitions.test.mjs | Partition checks follow the active runtime and policy split | `js/cc0-glazed-department-partitions.js` and Vite plugin registration |
| calloria-glb-optimization-workflow-safety-v82015.test.mjs | Manual opt-in, read-only default and review-only artifact path | `.github/workflows/calloria-glb-asset-optimization.yml` |
| calloria-glb-staff-runtime.test.mjs | Current plugin name/order and actual staff loader contract | `vite.config.js`, `build/calloria-glb-world-plugin.js`, `js/glb-world-integration.js` |
| calloria-in-world-workstation.test.mjs | Renamed workstation constants and current gameplay bridge | active workstation integration module |
| calloria-mobile-responsive-repair-v6-10.test.mjs | Current V8.13.3 helper export and mobile layout contract | `build/calloria-mobile-responsive-repair-v6-10.mjs` |
| calloria-third-person-current-world-v685.test.mjs | Current first-person touch/mobile versus optional desktop avatar contract | `build/calloria-third-person-player-plugin.mjs`, `js/production-world.js` |
| calloria-v611-mobile-interaction.test.mjs | Current mobile interaction/touch APIs | current mobile integration source |
| shift-performance-ledger-entry-v8131.test.mjs | Vite injects ledger import into `js/main.js`; `index.html` remains unchanged | `build/calloria-shift-performance-ledger-v813.mjs` |
| third-person-player-activation.test.mjs | Current desktop-avatar visibility and touch fallback contract | `build/calloria-third-person-player-plugin.mjs` |
| third-person-player-v704.test.mjs | Current diagnostic runner invocation in workflow | `.github/workflows/calloria-production-build.yml` |
| third-person-player.test.mjs | Current third-person plugin helper/API exports | `build/calloria-third-person-player-plugin.mjs` |
| calloria-cc0-office-lobby.test.mjs | Asset URL/licence/budget live in the policy module, not integration module | `js/cc0-office-lobby-policy.js`, `js/cc0-office-lobby-integration.js` |
| calloria-ergonomic-office-chairs.test.mjs | Chair asset/provenance/tier plan live in policy module | `js/office-chair-policy.js`, `js/cc0-office-chair-integration.js` |
| calloria-first-shift-activation.test.mjs | Uses live required anchors and current six-step mission copy | `js/production-world.js`, `js/world-gameplay-mission.js` |
| calloria-glb-first-world.test.mjs | GLB-first transformation tested against the current production-world and staff/office source modules | `build/calloria-glb-world-plugin.js`, `js/production-world.js`, `js/glb-world-integration.js`, `js/glb-office-world-integration.js` |
| calloria-glb-workstation-coverage.test.mjs | Device-tier coverage tested against active office module and exact plugin transform | `build/calloria-glb-world-plugin.js`, `js/glb-office-world-integration.js` |
| calloria-mobile-first-integration-v8141.test.mjs | Retired responsive-navigation helper name replaced by active installer functions | `public/calloria-mobile-first-v814.js` |

The table lists assertions reconciled in the included tests. It does not claim that every test in the full repository suite has been fixed.
