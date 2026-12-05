# CALLORIA v8.19.0 — Verification Report

## Focused feature regression tests

Command: `node --test tests/calloria-gameplay-layout-recovery-v8190.test.mjs`

**14 passed, 0 failed.**

Coverage includes hidden/zero-sized dock release, invalid measurements, viewport caps, dock/panel space calculations, stale CSS-variable clearing, visibility-state detection, browser lifecycle resynchronisation, parent HUD observation, stylesheet recovery and index integration.

## Cumulative packaged overlay tests

Command: `node --test tests/*.test.mjs`

**151 passed, 0 failed.**

The full TAP output is included in `TEST-RESULTS-CUMULATIVE-v8.19.0.txt`.

## Static validation

- JavaScript/MJS syntax: **33 files passed**.
- Relative JavaScript imports: **29 checked, 0 missing**.
- HTML IDs: **35 total, 35 unique, 0 duplicates**.
- Root stylesheet brace balance: **9 files checked, 9 balanced**.
- New v8.19.0 index references: **2 checked, 0 missing**.
- ZIP integrity and SHA-256 checksum generated after packaging.

The full application-only resources (for example the base `styles.css`, `js/main.js`, legacy engine files and `public/assets/`) are not part of this overlay. They must be preserved from the existing complete CALLORIA project; their presence was not revalidated from this overlay.

## Not verified

- Full CALLORIA Vite production build.
- Full project `npm test` outside the packaged overlay tests.
- WebGL rendering in a live browser.
- Physical Android/iOS gameplay and browser lifecycle behaviour.
- Production deployment.

## Result

The **14 focused tests and 151-test cumulative overlay suite passed**, together with the stated syntax and static checks. These results do not establish a full production build or live deployment.
