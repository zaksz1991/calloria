# FLOORSHIFT 3D / CALLORIA v8.14.3

## Cross-page header navigation contract repair

- Adds a shared `data-calloria-mobile-header` contract to every enhanced page header.
- Applies the same responsive drawer rules to plain `header nav` elements and nav-like header containers such as `.header-meta`.
- Covers the observed Agent Desk, Case Desk, Customer 360, Customer Care, Performance, Workforce and Voice Practice header variants.
- Gives menu links a full-width 48px touch target and a bounded, independently scrollable drawer.
- Adds explicit `aria-hidden` and open-state attributes, focuses the first menu item when opened, and restores focus to the toggle when Escape closes the drawer.
- Uses a separate 900px drawer breakpoint (without changing the 760px phone-dock classification), restoring correct ARIA state and Escape focus behaviour on small tablets.
- Restores original in-flow desktop navigation above 900px.
- Preserves the simulator dock, table wrappers and v8.14.2 route/viewport audit.

## Scope boundary

No agent workflow, recruitment logic, CRM data, call simulation, supervisor logic, Supabase schema or external provider integration is changed. This is an overlay, not a complete repository snapshot. The mobile acceptance milestone remains open pending live route and physical-device testing.
