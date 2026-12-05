# Verification — CALLORIA v8.18.7

## Automated results

| Check | Result |
|---|---:|
| Cumulative Node regression tests | 109 passed, 0 failed |
| JavaScript / MJS syntax checks | 25 files passed |
| Relative module imports | 22 checked, 0 missing |
| Root HTML IDs | 35 unique, 0 duplicates |
| Existing navigation routes | 17 present, 17 unique |
| CSS structure | 7 files, balanced braces |

The focused v8.18.7 tests cover inert / ARIA state activation, exact restoration of prior state, idempotent close restoration, target deduplication, invalid / empty target handling, runtime wiring, restoration-before-focus ordering and background scroll containment.

## Build and deployment boundary

- Full Vite production build: **not run**; this package intentionally contains an overlay, not the full application or dependency manifest.
- Full project `npm test`: **not run**; the package's 109-test cumulative suite was run directly with Node's test runner.
- Browser DOM integration: **not run**.
- Android / iOS physical-device test: **not run**.
- NVDA / VoiceOver / TalkBack session: **not run**.
- Vercel deployment: **not performed or verified**.

These results verify the packaged source contracts and test suite only. They do not certify the full application or deployed service.
