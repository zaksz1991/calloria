# CALLORIA v8.18.7 — Mobile Navigation Modal Isolation

This cumulative source overlay makes the mobile **More destinations** sheet behave as a modal for keyboard, pointer and assistive-technology users.

## Change

When the sheet opens, CALLORIA temporarily isolates the background application shell, the mobile navigation dock, the skip link and toast host. It sets `inert` and `aria-hidden` on those regions while preserving their previous values. When the sheet closes, the exact prior state is restored before focus returns to the original trigger.

The overlay also prevents the document behind the sheet from scrolling while preserving vertical scrolling inside the sheet. The existing dialog focus trap, Escape handling, navigation search, result state and all 17 route identifiers are retained.

## Files

- `index.html` — release marker and modal-isolation stylesheet reference.
- `js/calloria-mobile-navigation-v8176.js` — modal background isolation lifecycle.
- `js/calloria-mobile-modal-isolation-core-v8187.mjs` — reversible inert / ARIA state helper.
- `calloria-mobile-modal-isolation-v8187.css` — modal scroll containment and reduced-motion handling.
- `tests/` — cumulative regression suite plus v8.18.7 isolation tests.

This is an overlay, not the complete CALLORIA application. It does not include the full simulator runtime, production dependency manifest, original base styles, GLB assets, backend, or deployment configuration.
