# v8.15.0 — Agent Desk mobile workflow

## Changes

- Adds an Agent Desk-only mobile stylesheet and focus-navigation runtime.
- Converts the work queue into a horizontal, swipeable task selector on phone and tablet.
- Promotes a selected interaction to the first mobile work panel.
- Adds a “Back to interaction queue” control when a work item is selected; return centers the selected card in the swipe strip and restores keyboard focus.
- Improves filter, work metadata, ownership controls, wrap-up form, event history and service-knowledge layouts.
- Keeps 16px text in mobile form controls and touch-sized work actions.
- Preserves the existing desktop three-column Agent Desk presentation above 1024px.
- Adds a Vite integration gate that checks exact plugin order, the Agent Desk build entry and both assets.

## Not changed

No authentication, Supabase, Edge Function, database, environment variable, CRM, work-item, SLA, queue, ownership, permission, disposition, event, provider-message or career-progression logic was changed.
