# Source inspection — v8.16.2

Inspected upstream source files:
- `operations-intelligence.html`: header/nav, login/workspace boundary, period selector, core metrics, queue risk, staffing, channel chart, department table, trend chart, quality metrics, provider table and voice summary.
- `styles/operations-intelligence.css`: existing 6-column metric grid, 2-column panel layout, 3-column metric clusters, responsive-unaware header navigation and min-width 420px tables.
- `js/operations-intelligence-workbench.js`: Supabase password sign-in, bearer token on `calloria-operations-intelligence`, role-scope banner, dynamic table creation, channel/day renderers and visibility-aware 60-second refresh.
- `js/operations-intelligence-engine.js`: snapshot normalisation and metric formatting exports.

Relevant upstream references (main branch at time of inspection):
- https://raw.githubusercontent.com/zaksz1991/calloria/main/operations-intelligence.html
- https://raw.githubusercontent.com/zaksz1991/calloria/main/styles/operations-intelligence.css
- https://raw.githubusercontent.com/zaksz1991/calloria/main/js/operations-intelligence-workbench.js
- https://raw.githubusercontent.com/zaksz1991/calloria/main/js/operations-intelligence-engine.js

The extension deliberately avoids edits to those source files. The build gate fails if the inspected core structure/contracts drift.
