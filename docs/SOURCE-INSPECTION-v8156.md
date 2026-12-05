# Source inspection — v8.15.6

Inspected the current public `main` branch files for the target workspace:

- `performance.html`: confirmed the `perf-shell` and `perf-topbar` frame, staff navigation, four metric cards, career progression panel, employee scorecard/review/coaching views, manager scorecard table, QA evaluation form/rubric, scorecard/review dialogs and promotion exam overlay.
- `styles/performance.css`: confirmed the existing four-column metric row, split personal-review layout, manager/QA filter grids, wide scorecard tables, scorecard KPI fields, QA rubric and timed exam overlay.
- `js/performance-workbench.js`: confirmed dynamic team rows (`insertRow()`), dynamic KPI field construction, dynamic QA rubric construction, scorecard/review `showModal()` calls, exam question rendering, and existing authenticated API handlers.

The existing backend action names inspected include `my_dashboard`, `team_snapshot`, `save_scorecard`, `review_scorecard`, `save_qa_review`, `add_coaching`, `start_exam`, and `submit_exam`. The mobile package does not edit those workflow handlers or the performance scoring engine.

The Vite plugin validates static page identifiers plus dynamic source contracts in `js/performance-workbench.js`. It does not incorrectly require dynamically generated KPI/rubric rows to exist as literal HTML elements. The injected stylesheet and runtime are scoped to `performance.html`.

The in-package `tests/fixtures/plugin-project` is a minimal synthetic fixture for plugin-gate tests; it is not presented as the original repository source.
