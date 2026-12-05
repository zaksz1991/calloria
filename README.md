# FLOORSHIFT 3D / CALLORIA v8.15.4 — Knowledge Operations Mobile

A cumulative targeted overlay for the `knowledge-operations.html` staff workspace.

## Scope
- Responsive staff navigation with a mobile menu button, Escape handling and focus restoration.
- Mobile list-to-editor flow: record library first, selected record editor second, with a persistent return control.
- Better small-screen layout for article, platform and service fields; source verification controls; review/publication actions; briefing forms and notices.
- Desktop keeps the library and editor side by side and keeps normal staff navigation visible.
- The v8.15.3 Case Desk build-gate correction is included, together with the v8.15.2 Case/CRM CSS and runtime assets required by the retained Vite registration.

## No business-logic changes
This package does not change Supabase, Edge Functions, authentication, role checks, draft validation, independent reviewer checks, publishing, retirement, announcement acknowledgement or customer-facing retrieval.

## Installation boundary
Overlay only. Replace root `vite.config.js` and `build/calloria-case-crm-mobile-v8152.mjs`; add `build/calloria-knowledge-operations-mobile-v8154.mjs`; add/retain the listed public assets. Preserve all other repository files, prior mobile plugin files, `.git`, `public/assets`, GLBs, Supabase assets, environment variables and app source.

See `INSTALL-GITHUB-v8.15.4.md` before applying.
