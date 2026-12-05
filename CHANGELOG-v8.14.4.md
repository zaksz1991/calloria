# FLOORSHIFT 3D / CALLORIA v8.14.4

## Recruitment assessment mobile flow

### Scope

This release corrects the phone and small-tablet layouts for the recruitment assessment stage of the simulator. It targets the DOM emitted by the current `renderAssessment()`, `renderPracticalAssessment()`, `renderAssessmentReview()`, `renderAssessmentResult()` and `renderOffer()` functions in `js/main.js`.

### Changes

- Adds an assessment-only stylesheet loaded from the main `index.html` entry.
- Registers the assessment plugin after the production integration gate and shared v8.14 mobile layer.
- Hides the 3D floor and desktop sidebar while the recruitment assessment mode is active; neither is part of answering the assessment.
- Reflows aptitude and practical-call pages to one readable column.
- Enlarges answer targets and text for touch use.
- Keeps the Continue / Submit action visible in a fixed bottom action bar while allowing the answer and review content to scroll above it.
- Adds bottom content clearance so the final answer/review item can be scrolled fully above the action bar.
- Converts the response review to one column, stacks the practical customer strip, and adapts offer/appointment rows and failed-assessment metrics.
- Handles safe-area insets, narrow phones, landscape phones, tablets and desktop restoration.

### Preserved behaviour

- No question, answer, scoring, pass threshold, critical-breach, autosave, review, retake, employment offer or career logic is changed.
- This release does not replace recruitment with the main gameplay. Recruitment remains the entry gate; employed agent operations and career progression remain the product's core.
- The global mobile layer and v8.14.3 cross-page navigation repair are carried forward in the overlay.

### Not included / not claimed

- This is not a complete repository snapshot.
- No production Vite build, GitHub Actions run, Vercel deployment, live production-route test or physical Android/iPhone test was performed for this package.
- The mobile project-wide acceptance milestone remains open. This release covers recruitment assessment and employment outcome screens only.
