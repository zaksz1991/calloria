# FLOORSHIFT 3D / CALLORIA v8.15.2 — Case Desk + Customer 360 mobile workflow

## Added

- Collapsible, keyboard-operable navigation for the staff Case Desk and Customer 360 pages.
- Phone-first case workflow: case list is shown first; selecting a case opens a focused detail/handling view with a return-to-queue control.
- Case-detail mode suppresses duplicate queue heading and filter controls while the detail is open.
- Queue/detail state synchronises when the viewport crosses the mobile breakpoint and when the workbench redraws its selected case.
- Phone-first Customer 360 workflow: searching and results are shown first; opening a customer record changes to a focused profile view with a return-to-search control.
- Profile view hides the duplicate page heading and search sidebar on mobile while retaining the desktop two-column layout.
- Consent, linked identity, interaction timeline, and portfolio panels reflow into a single readable column.
- Four native CRM dialogs receive mobile-safe sizing, safe-area padding, internal scrolling, 16px form controls, and reachable action buttons.
- Tablet/phone navigation and view transitions support 320px–900px widths, including an 844px-wide landscape viewport.

## Preserved

- Supabase authentication/session handling and server-side staff authorization.
- Case Desk `calloria-case-desk` function contract, permissions, status transitions, assignment, public updates, encrypted internal notes and queue refresh.
- Customer 360 `calloria-customer-360` function contract, CRM search, consent history, identity handling, supervisor-only verification/erasure and recommendation controls.
- Customer contact/marketing/personalisation consent rules and warnings.
- Existing HTML, CSS, workbench JavaScript, database schema and environment variables.
- Agent Desk v8.15.0/v8.15.1 mobile layers.

## Implementation

- Adds `build/calloria-case-crm-mobile-v8152.mjs`.
- Adds `public/calloria-case-crm-mobile-v8152.css` and `public/calloria-case-crm-mobile-v8152.js`.
- Updates root `vite.config.js` to register the new page-scoped plugin after Agent Desk v8.15.1.
- Plugin checks both expected HTML entries, their existing workbench scripts/stylesheets, required markup and exact plugin order before use.
- Only `case-desk.html` and `customer-360.html` receive the v8.15.2 CSS/runtime.
- No HTML rewrite, database migration, Supabase change, environment variable, or new npm dependency.

## Scope boundary

This is a cumulative targeted overlay, not a complete repository replacement. The supplied directory retains v8.15.1 assets and test evidence. Earlier v8.15.0/v8.14 and core application plugins must already exist in the project. Full Vite production build, GitHub Actions, Vercel deployment, live route testing and physical-device testing were not performed.
