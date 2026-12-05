# FLOORSHIFT 3D v8.15.5 — Workforce Control Mobile

## Scope
A page-scoped mobile responsive layer for the existing Workforce Control workspace (`workforce.html`).

## Changes
- Accessible compact staff-navigation toggle with Escape, outside-click, focus restoration, and resize handling.
- Workforce metrics and personal shift/activity controls reflow into phone-friendly grids.
- Supervisor roster rows gain visible field labels and stack as cards on phones while retaining native table markup and desktop table presentation.
- Team filters, briefing acknowledgements, shift-planning form blocks and modal actions fit phone widths.
- Shift planning dialog becomes a safe-area-aware mobile bottom sheet with internal scrolling and reachable action buttons.
- Existing Supabase authentication, permission checks, server API calls, schedule calculations, clock-in/out, activity tracking, and briefing acknowledgement remain in the original workbench.

## Boundary
This is a cumulative targeted overlay. It is not a full source repository and does not certify every page in the application.
