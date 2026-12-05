# CALLORIA v8.18.1 — Source Review

## Scope reviewed

The v8.18.0-integrated main-page shell and assessment stylesheet were used as the base. The existing assessment detector remains the owner of the `calloria-mobile-assessment-ready` state and the existing action rail remains the source of Back / Next / Submit controls.

## Change made

A separate viewport coordinator was added. It is deliberately presentation-only: it measures the current action rail, reads VisualViewport dimensions and applies three CSS custom properties to `#viewRoot`. The existing CSS consumes the keyboard inset for the sticky rail's bottom offset and uses measured scroll clearance for the view and question scroll areas.

The coordinator is gated by the existing assessment-ready body class and the 760px mobile breakpoint. It cleans up its measurements when the assessment UI closes or the viewport returns to desktop width. Resize, orientation, content changes, action-rail size changes and VisualViewport resize/scroll events trigger remeasurement.

## Files

Replace:
- `index.html`
- `calloria-assessment-mobile-v8177.css`

Add:
- `js/calloria-assessment-viewport-v8181.js`
- `tests/calloria-assessment-viewport-v8181.test.mjs`
- release documentation and test results.

No assessment scoring or application workflow source was changed.
