# CALLORIA v8.20.1 — Verification

## Executed checks

| Check | Result |
|---|---:|
| Cumulative Node regression tests | **87 passed, 0 failed** |
| New route-recovery tests | 14 passed |
| JavaScript / MJS syntax checks | 13 passed, 0 failed |
| Relative local import checks | 14 checked, 0 missing |
| ZIP integrity | Passed after archive creation |

The cumulative suite includes prior native touch ownership, player collision, workstation wayfinding, obstacle-aware route planning and visible route-trail tests.

## Not executed

- Full project `npm test` / project-wide type or lint checks: the complete application package manifest and configuration are not included.
- Full Vite production build.
- Live browser/WebGL visual testing.
- Physical Android/iOS testing.
- Production Vercel deployment.

The deterministic tests validate the route-distance helper, passed-segment exclusion, cooldown policy and runtime integration assertions. They do not prove actual GPU rendering or physical-device behaviour.
