# Source inspection — v8.16.8 Organisation Administration

Inspected public `main` source in `zaksz1991/calloria`:

- `index.html`: contains the main navigation item `data-view="organization"`, and the dynamic content container `#viewRoot`.
- `js/main.js`: defines `renderOrganizationWorkspace()` for local demo mode and `renderCloudOrganizationWorkspace(cloud)` for the server-backed tenant mode.
- The local renderer emits `.org-grid`, `.org-summary-grid`, `.org-member-list`, `.org-member-actions`, `.org-form-grid`, `.org-policy-grid`, `.org-role-table`, `.org-security-note`, `.org-audit-list`, `.org-audit-row` and `.org-disclaimer`.
- The cloud renderer emits `.cloud-tenant-banner`, `.org-member-list`, `.org-form-grid`, `.org-policy-grid` and `.cloud-local-progress-note`. Invitation records are rendered as ordinary `.data-row` siblings beneath the “Pending and recent invitations” heading; they are not wrapped in a `.cloud-invite-list` element.
- `styles.css` currently gives `.org-role-table` a 570px minimum width and has two-column form grids, member lists and a two-column audit-row layout. The existing 700px media rule stacks forms and audit entries but does not remove the role table's minimum width.

This mobile overlay is deliberately scoped to `#viewRoot` and the Organisation view classes. It does not change the shared 3D floor, other core views or separate workbench pages.

Source links:
- https://github.com/zaksz1991/calloria/blob/main/index.html
- https://github.com/zaksz1991/calloria/blob/main/js/main.js
- https://github.com/zaksz1991/calloria/blob/main/styles.css
