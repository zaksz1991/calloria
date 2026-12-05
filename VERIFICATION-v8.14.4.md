# v8.14.4 Verification Report

## 1. Scope verified

The assessment stylesheet was matched to the current `js/main.js` render structures:

- `renderAssessment()` — aptitude question page and answer choices.
- `renderPracticalAssessment()` — practical call stage and customer strip.
- `renderAssessmentReview()` — final response review and edit actions.
- `renderAssessmentResult()` — assessment-not-passed result and retake action.
- `renderOffer()` — employment offer and appointment details.

The Vite plugin is registered after the production integration gate and shared v8.14 mobile plugin. It injects one assessment stylesheet into `index.html` only.

## 2. Node regression results

Command executed in the isolated package workspace:

`node --test tests/assessment-mobile-v8144.test.mjs tests/calloria-mobile-v8142-regression.test.mjs tests/calloria-mobile-header-nav-v8143.test.mjs`

Result: **22 tests passed, 0 failed**.

Coverage includes plugin ordering and uniqueness, missing stylesheet rejection, main-entry-only injection, idempotency, exact renderer selectors, preserved assessment logic contracts, shared mobile activation, cross-page navigation drawer behaviour and responsive controls.

## 3. Chromium viewport results

A local Chromium browser was launched with Playwright. The test runner opened five HTML fixtures based on the current application renderer's assessment markup and applied the release CSS. It checked seven viewport configurations per state, for **35 total state/viewport checks**.

| Assessment state | Tested viewports |
|---|---|
| Aptitude question | 320×740, 360×800, 390×844, 430×932, 844×390, 768×1024, 1024×768 |
| Practical customer call | Same seven viewports |
| Final response review | Same seven viewports |
| Employment offer | Same seven viewports |
| Assessment not passed | Same seven viewports |

Result: **35 passed, 0 failed**.

Checks covered horizontal overflow, viewport containment of answer and action controls, removal of the 3D backdrop/sidebar during assessment mode, desktop restoration, minimum answer target height, fixed action bar visibility, and scroll clearance so the last answer/review item can be brought fully above the action bar. Offer and retake actions were checked for horizontal fit and scroll reachability.

## 4. CSS and syntax results

- Recursive CSS parsing with `tinycss2`: **0 declaration/rule syntax errors**.
- `node --check vite.config.js`: passed.
- `node --check build/calloria-assessment-mobile-v8144.mjs`: passed.
- `node --check build/calloria-mobile-first-rebuild-v814.mjs`: passed.
- `node --check public/calloria-mobile-first-v814.js`: passed.
- ZIP integrity is recorded in the release packaging checks.

## 5. Not verified / not claimed

- No full Vite production build was run against the complete repository. This working package does not contain the entire application source tree or dependency installation.
- No complete GitHub Actions workflow was run.
- No Vercel production deployment was performed or verified.
- No live assessment route on the deployed site was browser-tested.
- No physical Android or iPhone device was tested.
- The HTML fixtures reproduce renderer markup and relevant baseline styles; their screenshots are not production screenshots.
- No claim is made that the entire FLOORSHIFT 3D application is now responsive. The mobile milestone remains open for Agent Desk, CRM, call queues, digital channels, supervisor, QA, workforce and 3D workplace screens.

## 6. Release status

**Prepared and locally verified at the focused-package level. Not deployed.**
