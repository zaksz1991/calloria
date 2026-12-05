# Source Inspection — Organisation build gate

Inspected the public repository at the deployment's supplied commit `a0f1b7a`.

`js/main.js` contains the local and cloud organisation renderers:

- `renderOrganizationWorkspace()`.
- `renderCloudOrganizationWorkspace(cloud)`.

The local workspace markup uses `class="grid two org-grid"` at the organisation grid wrapper and `class="ops-summary-grid org-summary-grid"` at the metrics wrapper. Other expected organisation classes appear on their own class attributes in the local/cloud templates.

`styles.css` contains the expected `.org-grid`, `.org-role-table`, `.org-member-list`, `.org-policy-grid` and `.org-audit-row` rules, including the 570px legacy role table width expected by the build validator.

Source links:
- https://raw.githubusercontent.com/zaksz1991/calloria/a0f1b7a/js/main.js
- https://raw.githubusercontent.com/zaksz1991/calloria/a0f1b7a/styles.css

The source was inspected, not modified. Production fix is restricted to the build validator.
