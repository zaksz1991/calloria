# FLOORSHIFT 3D / CALLORIA v8.14.2 — Phone Navigation & Workspace Repair

## Why this release exists

The v8.14.0/v8.14.1 shared mobile layer supplied general responsive rules and integration, but the actual application has different page structures. The main simulator has a 15-action sidebar. Agent Desk has a three-panel queue/interaction/tools workspace. Performance, Workforce and Customer Care use independent headers, navigation and grids. A generic one-column rule is not enough to make these structures usable on a phone.

## Changes

- Replaces the simulator's compressed 15-item horizontal icon strip with five labelled primary actions (Home, Inbound, Outbound, Digital, Cases) plus a More control.
- More opens the existing sidebar as an accessible two-column navigation drawer. It preserves the original navigation buttons and their event listeners; it does not clone or replace business actions.
- Adds an accessible backdrop, Escape-to-close and focus movement.
- Converts Agent Desk's desktop three-panel workspace into a deliberate phone stack, with bounded queue height and full-width interaction actions.
- Reworks Performance & Career, Workforce and Customer Care layouts at phone widths using their actual page class names.
- Keeps dense tables inside horizontal scroll regions rather than widening the whole document.
- Adds phone keyboard/visual-viewport measurements for composers and forms.
- Adds optional route-level diagnostics through `?mobileaudit=1`. The report lists viewport size, document width and element bounds; it does not capture customer values or message content.
- Installs the same responsive CSS/runtime on all 20 configured Vite HTML entries through the existing v8.14.1 HTML integration plugin.

## Preserved

- Recruitment remains the employment entry gate.
- Assessment, employment, agent operations, CRM, queues, voice and digital channels, supervisor/QA, metrics and career progression logic are not rewritten.
- No database schema, Supabase function, API key, external provider or application business record is changed.
- All unlisted project source, GLB files, environment variables and Vercel settings remain untouched.

## Verification boundary

Seven focused Node tests pass. JavaScript syntax checks pass. The CSS parser reports no syntax errors. The full repository test suite, complete Vite production build, browser walkthrough of the live app and physical Android/iPhone testing have not been completed in this workspace. This is a targeted mobile layout repair, not a mobile-responsiveness certification.
