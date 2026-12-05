# CALLORIA v8.18.5 — Dynamic Navigation Resilience

## Summary

The mobile dock and More sheet now reconcile themselves against the live desktop sidebar instead of assuming the navigation inventory never changes after first page load.

## Changes

- Re-reads the existing `.sidebar .nav-item[data-view]` inventory when navigation mutations occur.
- Adds newly registered destinations to the correct primary or secondary group; unknown destinations remain reachable under **Other**.
- Removes destinations that become hidden or unavailable through `hidden`, `aria-hidden`, CSS `display:none` or CSS `visibility:hidden` state.
- Synchronises native disabled and `aria-disabled` permissions to mobile clones.
- Updates labels, icons, counts and active-route state when the desktop source navigation changes.
- Rebuilds route groups only when the destination inventory or order changes, not for ordinary active-state or label changes.
- Preserves search text during inventory refresh and restores keyboard focus to the same surviving destination where possible.
- Coalesces bursts of DOM mutations into one microtask sync.
- Adds an accessible empty state when no secondary destinations are available.
- Keeps the live destination count in a non-sensitive document data attribute for local diagnostics.

## Preserved behaviour

- Existing routing and source sidebar remain authoritative.
- Existing five primary destinations and 12 secondary destinations remain unchanged for the current 17-route catalogue.
- Search behaviour, permissions, assessment mode, game-mode suppression, focus trap, Escape handling and focus restoration remain in place.
- No recruitment, scoring, CRM, queue, workforce, Supabase, server, asset or 3D gameplay logic changes.

## Verification boundary

The cumulative package regression suite and static checks pass. This package does not include the complete application runtime, dependencies, GLB assets or Vite configuration; therefore no full application production build, browser session, physical-device test or live deployment is claimed.
