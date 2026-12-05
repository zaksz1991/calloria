# CALLORIA Changelog — v8.17.8

## Accessibility and keyboard UX

This release layers accessible navigation feedback and keyboard visibility onto the existing v8.17.7 mobile assessment and v8.17.6 mobile navigation work.

### Added
- Keyboard-only Skip to main content entry point.
- Context-aware skip target for normal workspace, launch screen and main application surface.
- Polite screen-reader announcement when the workspace changes.
- Visible keyboard focus styling.
- Increased-contrast and forced-colour adaptations.
- Reduced-motion handling.

### Preserved
- Existing route identifiers and application navigation handlers.
- Existing assessment scoring, timers, answers and recruitment flow.
- Existing 3D/gameplay, persistence, CRM and service logic.
- Existing v8.17.6 and v8.17.7 enhancement modules.

### Not included
- No changes to Supabase, authentication, RLS, migrations, Edge Functions, provider secrets or deployment configuration.
