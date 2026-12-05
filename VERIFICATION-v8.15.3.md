# v8.15.3 Verification

## Confirmed

- Corrected the plugin validation contract to distinguish static HTML shell markup from dynamically rendered Case Desk markup.
- Regressions run: `tests/case-crm-mobile-v8152.test.mjs` and `tests/agent-desk-mobile-v8151.test.mjs`.
- Node tests: **21 passed, 0 failed**.
- Existing Case Desk / Customer 360 Chromium fixture suite: **164 passed, 0 failed** across the eight configured viewport classes. This re-ran the v8.15.2 page fixtures; the v8.15.3 change does not alter the runtime or page CSS.
- `node --check` passed for the corrected Vite plugin, existing Case/CRM runtime, existing v8.15.1 runtime and `vite.config.js`.
- Tests prove the plugin accepts a Case Desk shell with no static `.case-editor`, provided the workbench source contains the dynamic renderer marker.
- Tests prove the plugin rejects a workbench source where the dynamic `.case-editor` renderer marker has actually been removed.

## Not confirmed

- No full Vite production build was run because the complete project source tree and dependencies were not available in this workspace.
- No GitHub push, Vercel deployment, production browser session or physical Android/iPhone test was performed.
- The supplied Vercel log is the evidence for the original production failure. The corrected assertion is unit-tested but still requires a new Vercel build to confirm the full project proceeds successfully.
