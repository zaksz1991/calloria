# v8.15.5 source inspection

The following public `main` source files were inspected before authoring this overlay:

- `workforce.html` — https://raw.githubusercontent.com/zaksz1991/calloria/main/workforce.html
- `styles/workforce.css` — https://raw.githubusercontent.com/zaksz1991/calloria/main/styles/workforce.css
- `js/wfm-workbench.js` — https://raw.githubusercontent.com/zaksz1991/calloria/main/js/wfm-workbench.js

Confirmed page structure in `workforce.html`:

- `.wfm-topbar`, `.wfm-brand`, `nav.wfm-nav[aria-label="Staff tools"]`
- `.wfm-metrics`, `.wfm-grid`, `.my-shift-panel`, `.briefing-panel`
- `.activity-buttons` and the existing clock-in/out actions
- supervisor `#wfm-team-panel`, `.team-filters`, `.table-wrap`, and `#wfm-team-rows`
- `#wfm-shift-dialog` with `.dialog-form`, `.form-two`, `.block-row`, and `.dialog-actions`

Confirmed `styles/workforce.css` already had a responsive foundation. At phone widths, however, the navigation remained a visible wrapping list; the supervisor roster remained a `min-width:780px` table in an overflow scroller; and shift block rows retained dense multi-column form controls.

Confirmed `js/wfm-workbench.js` `renderTeam()` creates six `<td>` values per shift row, then appends those rows into `#wfm-team-rows`. Refresh replaces the body's children, so the mobile enhancement uses a `MutationObserver` to reapply the six corresponding header labels after every render. The same JS file owns the protected `clock_in`, `clock_out`, `change_activity`, shift creation and briefing actions.

No original business logic was rewritten. The new script is deliberately limited to accessible navigation state and semantic roster-cell labeling. The plugin gates installation on the original entry markup, stylesheet/workbench files and the current six-cell renderer contract.

Source verification reflects the public repository content inspected during preparation. It does not prove that the code was deployed or that the latest Vercel source commit is identical unless the deployment commit is checked separately.
