# FLOORSHIFT 3D v8.16.0 — Sales Desk Mobile Workflow

## Scope

Adds a targeted mobile presentation layer for the existing Sales Desk without changing its authenticated workbench, permission map, Edge Function, Supabase operations, product catalogue or sales-engine rules.

## Changes

- Mobile staff navigation collapses into an accessible Menu/Close control with Escape and outside-click handling.
- Workspace navigation separates the three-column desktop layout into Pipeline, New Opportunity and Opportunity Detail mobile views.
- A detail view appears only after the existing `selectOpportunity()`/`renderDetail()` workflow successfully removes the `hidden` state from `#opportunity-detail`.
- Back controls restore the pipeline and return focus to the selected opportunity card.
- Opportunity creation, filters, stage changes, customer-requested recommendations, consent-gated proactive cross-sell, consent-checked follow-ups, follow-up completion and event history are sized for touch interaction.
- Product/service portfolio is collapsible on phones and remains fully visible on desktop.
- Desktop three-panel layout remains unchanged above 760px.

## Non-changes

No pricing, customer consent, data collection, recommendations engine, auth, staff scopes, audit trail, workflow state machine or outbound messaging behaviour is changed.
