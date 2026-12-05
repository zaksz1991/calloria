# CALLORIA v8.17.7 — Source review

## Source basis

The prior v8.17.6 package supplied the current `index.html` shell and documented the existing assessment state class `calloria-assessment-mode`, the dynamic `#viewRoot`, the main application module and mobile navigation module. The v8.17.7 package carries that HTML file forward and adds a scoped assessment-only stylesheet and runtime adapter.

## Identified usability risk

The prior release suppressed the mobile navigation while the body has `calloria-assessment-mode`, but it did not itself guarantee that dynamically rendered answer controls, multi-column choice groups or navigation buttons would fit a narrow viewport. That leaves the question content and progression controls dependent on each assessment component's original desktop layout.

## Implementation review

- Enhancements activate only when explicit assessment mode or assessment/question/answer structure is detected.
- Choice groups are decorated from radio/checkbox semantics and common assessment markup conventions.
- Existing buttons are not replaced. The adapter adds presentation classes and action-kind metadata only.
- CSS is scoped beneath `body.calloria-mobile-assessment-ready`.
- The Next/Continue/Submit controls are not hidden or removed.
- The adapter observes the live view because assessment content is rendered dynamically.
- No third-party package, database change, provider key, Supabase migration or Vercel variable is introduced.

## Deliberately unchanged

Scoring, answers, question order, timers, recruitment decisions, local/cloud persistence, route IDs, CRM, 3D assets and all service integrations are outside this patch.

## Limits

The exact assessment component markup and the full v8.17.2 application tree were not part of this package's source base. The adapter therefore supports explicit assessment mode and common semantic patterns, with a focused source-level regression suite. It still requires end-to-end verification against the actual assessment screens at phone widths before the behaviour can be certified for commercial release.
