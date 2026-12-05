# Source inspection — v8.16.0 Sales Desk

Inspected public source files:

- `sales-desk.html`: multi-entry page with login panel, staff workspace, metrics, `.main-grid`, `.create-panel`, `.pipeline-panel`, `.detail-panel`, opportunity queue and detail sections for recommendations, stage actions, follow-ups and audit events.
- `styles/sales-desk.css`: desktop 3-column grid; 2-column/tablet transition around 1050px; existing phone breakpoint around 700px.
- `js/sales-desk-workbench.js`: `renderList()` builds `.opportunity-card` buttons; `selectOpportunity(id)` loads details; `renderDetail()` sets `#opportunity-detail.hidden=false` after a successful selection; recommendation, stage and follow-up workflows are separate functions.

The plugin validates those contracts at Vite config resolution. The runtime responds to the original detail element's `hidden` attribute rather than duplicating the business selection state.
