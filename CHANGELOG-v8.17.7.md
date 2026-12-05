# CALLORIA v8.17.7 — Mobile assessment flow

## Added

- A scoped mobile layout adapter for recruitment, aptitude and other assessment screens.
- Automatic detection through the existing `calloria-assessment-mode` state, assessment-specific markup and question/answer structure.
- Responsive single-column answer groups so choices do not remain squeezed into desktop columns on narrow screens.
- Larger answer targets, consistent spacing, readable wrapping and visible keyboard focus.
- Mobile action controls with safe-area-aware sticky placement so Back and Next/Continue/Submit remain reachable while a long question is scrolled.
- A short-landscape fallback that returns the action area to normal document flow.
- Horizontal scrolling for assessment tables instead of page-wide horizontal overflow.
- Dynamic observation so the layout is re-applied when the assessment renders or changes questions.

## Preserved

- Existing assessment questions, choices, scoring and pass thresholds.
- The main application's assessment state and answer event handlers.
- Existing route names and desktop layout rules outside assessment mode.
- The v8.17.6 mobile navigation and all existing project scripts.
- Existing recruitment and employment progression.

## Release boundary

This is an additive source overlay based on the v8.17.6 `index.html` included in the preceding upgrade package. It is not a complete CALLORIA repository snapshot. The supplied `index.html` is the complete replacement for that file; all other application source, public assets, credentials and configuration remain in the existing project.
