# CALLORIA v8.19.9 — Verification Report

## Automated checks

| Check | Result |
|---|---:|
| Pointer ownership regression tests (v8.19.6) | 11 passed |
| Player collision regression tests (v8.19.7) | 18 passed |
| Station wayfinding regression tests (v8.19.8) | 18 passed |
| Obstacle-aware routing tests (v8.19.9) | 14 passed |
| **Combined Node test suite** | **61 passed, 0 failed** |
| JavaScript / MJS syntax checks | 5 files passed |
| Local relative imports | 5 resolved, 0 missing |
| Production workstation route coverage | 12 / 12 reachable from reception spawn |
| Route waypoint collision checks | Passed for all tested workstation routes |
| Diagonal corner-cut prevention | Passed |
| Route simplification clearance checks | Passed |
| ZIP archive integrity | Passed after package creation |

Complete test output: `TEST-RESULTS-v8.19.9.txt`.

## Source checksums

| File | SHA-256 |
|---|---|
| `js/production-world.js` | `63cddb7ba0de6af66f7b5e3f3fb10edd89a2b8d9ba69010ae557c525a6836290` |
| `js/calloria-route-planning-core-v8199.mjs` | `add1949bba50c3f272785129338cb0820497761527e85e756af17f14dd2e1ac3` |
| `js/calloria-player-collision-core-v8197.mjs` | `4c9ef73ef865673a4fd6a8ffe62815ecf6aa9dd1ef08c719c01cea07840a667d` |
| `js/calloria-pointer-ownership-core-v8196.mjs` | `fc830434d30aa97e31bc4e9ba3c935fa215eb024fe1ef81cd93a6ec33a25889d` |
| `js/calloria-wayfinding-core-v8198.mjs` | `94992b3d024731d7fedcf7c395b1f4252fbe0d2a9c30f8db13b17c851c33bff9` |

## Not verified

- Full project `npm test`, `npm run check` or Vite production build. The full repository package manifest, Vite configuration and all application source were not available in this workspace.
- Live browser/WebGL rendering or interaction with the full page layout.
- Physical Android/iOS multi-touch and performance testing.
- Vercel build or production deployment.

The automated suite verifies the isolated path planner, source wiring, the production collision map and the carried-forward touch / collision / wayfinding helpers. It does not establish production deployment readiness.
