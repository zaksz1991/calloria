# CALLORIA v8.18.9 — Verification Report

## Focused feature tests

Command: `node --test tests/calloria-gameplay-mobile-v8189.test.mjs`

**16 passed, 0 failed.**

## Cumulative overlay regression suite

Command: `node --test tests/*.test.mjs`

**137 passed, 0 failed.** The previous release-marker assertions were updated to recognise the v8.18.9 label; their feature assertions remain in the suite.

Full TAP outputs are included in:

- `TEST-RESULTS-v8.18.9.txt`
- `TEST-RESULTS-CUMULATIVE-v8.18.9.txt`

## Static checks

- JavaScript/MJS syntax: **30 files passed** across `js/` and `tests/`.
- HTML IDs: **35 total, 35 unique, 0 duplicates**.
- Static relative imports: **16 checked, 0 missing**.
- CSS structural balance: **8 root CSS files checked**.
- New index references: **2 checked, 0 missing**.
- ZIP integrity and SHA-256 checksum generated after packaging.

## Not verified

- Full CALLORIA `npm test` against the complete application source tree.
- Full Vite production build in the complete application workspace.
- Real WebGL rendering in a browser on Android/iOS.
- Physical-device testing in portrait and landscape orientation.
- Actual address-bar expansion/collapse and safe-area behaviour on multiple browsers.
- Production deployment.

## Result

The **16 focused tests and 137-test cumulative overlay suite passed**, along with the listed static checks. These results do not establish a full production build or a live deployment.
