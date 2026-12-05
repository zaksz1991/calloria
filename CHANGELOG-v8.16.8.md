# FLOORSHIFT 3D v8.16.8 — Organisation Administration Mobile

## Scope
A focused responsive presentation layer for the Organisation view rendered inside the core `index.html` application. It supports both local demonstration mode and the server-backed cloud organisation workspace.

## Changes
- Reflows organisation summary metrics into two columns on phones.
- Makes organisation identity, staff directory, invitations, policy forms, department catalogue, role permissions and audit history fit narrow screens.
- Reflows member records and action buttons into readable mobile cards.
- Converts the six-column Role Permission Matrix to stacked, labelled role cards on mobile; the original table layout remains on desktop.
- Makes organisation/policy/invitation form controls full-width and touch-sized, with 16px input text to avoid common mobile browser auto-zoom.
- Reflows cloud tenant banners, data-boundary notes and audit entries.
- Adds 320px-specific and short-landscape handling.
- Preserves the previous core simulator/mobile plugin sequence and all organisation business logic.

## Compatibility
- No JavaScript application runtime changed.
- No authentication, role checks, RLS, tenant isolation, Supabase RPC, form submission or persistence code changed.
- No npm dependencies, environment variables, migrations or Edge Functions added.
- Vite CSS is injected into `index.html` only.
