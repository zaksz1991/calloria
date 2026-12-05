# CALLORIA v8.18.0 — Assessment Layout Isolation

## Change

The v8.17.7 assessment enhancement detected assessment surfaces correctly, but several layout declarations were applied at every viewport width. In particular, answer groups were forced into one column and action wrappers were changed to flex layout even on desktop.

v8.18.0 moves the touch-first presentation rules into the `max-width: 760px` media query. Desktop layout is now left to the existing application stylesheet. Mobile answer stacking, 48px touch controls, the sticky action rail, safe-area spacing, narrow-phone behaviour and short-landscape fallback remain available.

## Scope

- Replaces `calloria-assessment-mobile-v8177.css` only.
- Adds `tests/calloria-assessment-layout-isolation-v8180.test.mjs`.
- Does not change assessment detection, question content, scoring, answer persistence, recruitment progression or any backend contract.
- No database migration, environment variable, dependency or service change.

## Verification boundary

The included focused regression tests verify the CSS breakpoint boundary and preservation of the existing assessment integration. They do not replace the full CALLORIA test suite, Vite production build or physical-device testing.
