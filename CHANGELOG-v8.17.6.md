# CALLORIA v8.17.6 — Mobile Navigation & Workspace Access

## Fixed

- Replaces the phone-width horizontal strip of 17 tiny navigation destinations with five high-frequency destinations and a dedicated **More** sheet.
- Keeps the existing desktop sidebar and original `data-view` routing contract.
- Groups secondary destinations into Work, Knowledge & performance, and Management.
- Keeps future/unmapped destinations reachable under an automatic **Other** group.
- Mirrors active and disabled state from the existing navigation, including live queue/count labels.
- Removes copied element IDs from cloned navigation controls to prevent duplicate IDs such as `inboundCount` and `commitmentCount`.
- Adds safe-area spacing, touch-sized controls, keyboard focus handling, Escape-to-close, focus trapping and an explicit close button.
- Hides the new mobile navigation during launch, immersive gameplay and recruitment assessment modes.
- Keeps Customer Care reachable from the More sheet.

## Preserved

- Existing recruitment, aptitude, practical assessment, offer and employment rules.
- Existing view state, app event delegation, 3D world, GLB integration, CRM, channel operations, supervisor and workforce workflows.
- Existing Supabase configuration, environment variables, database schema and API integrations.
- Existing desktop navigation and application route identifiers.

## Scope

This is a focused source overlay for the existing main-branch application. It is not a complete CALLORIA repository snapshot and does not include existing 3D assets or unrelated source files.
