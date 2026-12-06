# CALLORIA v8.19.1 — Verification Report

## Automated tests

- Focused keyboard-aware workstation tests: **18 passed, 0 failed**.
- Cumulative packaged overlay tests: **169 passed, 0 failed**.

## Static checks

- JavaScript/MJS syntax: **35 files passed**.
- Relative local imports: **31 checked, 0 missing**.
- HTML IDs: **35 total, 35 unique, 0 duplicates**.
- Root CSS: **10 files checked, 0 unbalanced blocks**.
- New stylesheet linked exactly once from `index.html`.
- ZIP integrity checked after packaging.

## Scope reviewed

The runtime limits keyboard handling to editable controls inside the in-game `#stationPanel` on touch-capable devices. The joystick/action dock is temporarily hidden only while keyboard occlusion is detected. The station panel remains scrollable and focused fields are moved into view. The dock returns after viewport recovery.

No form submission, answer value, game movement, assessment scoring, recruitment decision, CRM, API, authentication or persistence logic is changed.

## Not verified

- Full application Vite production build.
- Browser-based WebGL game playtest.
- Real Android and iOS devices/keyboards, including floating keyboards that expose no viewport/VirtualKeyboard occlusion signal.
- Screen-reader/device accessibility validation.
- Production deployment.

The packaged automated checks are source-level evidence only and are not a claim that the production site has been updated.
