# Source Review — CALLORIA v8.18.8

## Reviewed baseline

Reviewed the cumulative v8.18.7 overlay: mobile navigation runtime, mobile More dialog markup and focus trap, modal background isolation helper, mobile navigation inventory/search helpers, stylesheet references, release marker and all package regression tests.

## Confirmed gap

The existing runtime trapped sequential Tab navigation but had no document-level `focusin` containment guard. Programmatic focus or other browser/application focus changes could therefore move focus to a background element while the mobile dialog remained open. The Tab list also used a narrower inline selector and did not account for `inert` ancestors or computed CSS visibility.

## Change

- Added one framework-free helper module for focus containment, eligibility and fallback resolution.
- Added a guarded document-level `focusin` listener to the existing mobile navigation runtime.
- Used a recursion flag while redirecting focus.
- Reused the same visibility / eligibility rules for the Tab key loop.
- Preserved the pre-existing modal isolation and close/restore lifecycle.
- Updated the release marker and adjusted cumulative assertions to target the new marker and helper.

## Validation performed

The cumulative package test suite passed: 121/121. Static syntax checks passed for 27 JS/MJS files. All 24 relative imports resolved. Seven top-level CSS files had balanced braces. The HTML contained 35 IDs with no duplicates.

## Limitations

No complete production repository, full Vite configuration or browser harness is included in this overlay. No full application build, real browser focus simulation, assistive-technology audit, physical-device testing or deployment was performed. Focus behaviour is covered by pure-helper and source integration tests; actual runtime acceptance remains required in the deployed app.
