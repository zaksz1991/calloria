# CALLORIA v8.18.0 — Source Review

## Observed issue

In the supplied v8.17.7 assessment stylesheet, answer options were set to a one-column CSS grid and option labels/action wrappers were set to flex layout outside the mobile media query. This meant the mobile presentation rules could also override the application's desktop assessment layout.

## Change made

- Generic min-width and overflow safeguards remain at the base level.
- Touch-first answer cards, single-column option groups, large controls, and the sticky action rail are now scoped to `max-width: 760px`.
- The `max-width: 380px` compact-phone behaviour remains.
- Short landscape screens retain the non-sticky action fallback.
- Assessment detection, action classification and scoring code are not modified.
- The main page release label is updated to v8.18.0; existing stylesheet and runtime references are retained.

## Files

- Replaced `calloria-assessment-mobile-v8177.css`.
- Updated `index.html` for the release label only.
- Added one focused CSS regression test.

This is a targeted overlay, not a full application source archive.
