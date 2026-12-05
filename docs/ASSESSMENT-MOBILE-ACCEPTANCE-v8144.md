# v8.14.4 — Recruitment Assessment Mobile Acceptance

## Included screens

| Screen | Required behaviour |
|---|---|
| Aptitude question | One column; question and help copy readable; options stack; fixed Continue action remains visible |
| Practical customer call | Customer identity strip wraps cleanly; practical stage prompt and options remain readable |
| Final response review | Review sections stack; answer text wraps; Edit response controls remain full-width and reachable |
| Employment offer | Offer card stacks above appointment details; contract rows wrap; Accept offer is reachable |
| Assessment not passed | Result text and three metric cards stack; Retake assessment is reachable |

## Viewport matrix

Test each included screen in these viewport configurations:

- 320 × 740 portrait.
- 360 × 800 portrait.
- 390 × 844 portrait.
- 430 × 932 portrait.
- 844 × 390 landscape.
- 768 × 1024 tablet.
- 1024 × 768 desktop control.

## Release acceptance criteria

- No horizontal document overflow.
- No choice text is truncated horizontally.
- Answer choices have at least 56px height at phone widths.
- Continue / Submit remains visible while the page scrolls.
- The final answer/review content can be scrolled completely above the fixed action bar.
- Employment offer and retake actions remain reachable after scrolling.
- The 3D world panel and left desktop sidebar do not consume the assessment viewport.
- At desktop width, the original world/sidebar and static assessment footer are restored.
- No answer, scoring, critical security breach, save/resume or hiring logic changes.

## Test provenance

The automated fixture uses the same main render class names and the core markup shape from the current `js/main.js` assessment render functions. It is a layout fixture, not a live application page. Physical Android and iPhone acceptance is still required before marking this milestone complete.
