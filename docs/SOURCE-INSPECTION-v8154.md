# Source inspection — v8.15.4

Inspected the repository source at the supplied/current production baseline (`main`, Vercel log commit `a0be31a`) through the public GitHub raw-file views.

## Knowledge Operations page
- Entry: `knowledge-operations.html`
- Existing stylesheet: `styles/knowledge-operations.css`
- Existing workbench: `js/knowledge-operations-workbench.js`
- Vite build entry: `knowledgeOperations` → `knowledge-operations.html`

Static page anchors checked:
- `.ko-topbar` and `nav[aria-label="Staff navigation"]`
- `.ko-layout`, `.ko-record-panel`, `#ko-record-list`
- `.ko-editor-panel`, `#ko-record-form`, `#ko-record-actions`
- `#ko-announcement-form`

The page has a records panel and editor panel in a two-column layout at desktop widths, and its original stylesheet stacks those panels below 1000px. The v8.15.4 runtime provides a separate mobile list/editor view below 760px while preserving the existing desktop layout.

## Existing workbench behavior retained
The workbench already owns Supabase session handling, calls the `calloria-knowledge-operations` Edge Function with the staff session, controls draft/review/publish/retire visibility from role access, and renders announcements. The mobile runtime does not call APIs or change any of those handlers.

## Source references
- `knowledge-operations.html`: https://raw.githubusercontent.com/zaksz1991/calloria/a0be31a/knowledge-operations.html
- `styles/knowledge-operations.css`: https://raw.githubusercontent.com/zaksz1991/calloria/a0be31a/styles/knowledge-operations.css
- `js/knowledge-operations-workbench.js`: https://raw.githubusercontent.com/zaksz1991/calloria/a0be31a/js/knowledge-operations-workbench.js
- `vite.config.js`: https://raw.githubusercontent.com/zaksz1991/calloria/a0be31a/vite.config.js

The synthetic browser fixture mirrors the inspected page structure. It is not a copy of production data and is not a live authenticated test.
