# CALLORIA v8.18.8 — Mobile Modal Focus Containment

## Problem addressed

The mobile More destinations sheet already used `aria-modal`, a Tab-key loop and focus restoration. Those mechanisms did not prevent application scripts or browser-driven focus changes from moving focus onto a background control while the sheet remained open. The old Tab selector also did not consistently exclude controls hidden by an inert or `aria-hidden` ancestor.

## Changes

- Added `js/calloria-mobile-modal-focus-core-v8188.mjs` with shared focus eligibility, containment and fallback-target helpers.
- Added a document-level `focusin` guard while the mobile More sheet is open. Focus that escapes the dialog is redirected to the last valid in-dialog control, or the first available control.
- Added recursion protection to avoid a focus-redirection loop.
- Replaced the inline Tab-trap selector with a shared focusable-element collector.
- The collector excludes disabled controls, hidden controls, negative-tabindex controls, controls under hidden / inert / `aria-hidden` ancestors, and controls with non-rendered CSS visibility.
- Preserved the prior modal isolation, focus restoration, Escape handling, mobile search, destination filtering and route inventory.
- Updated the visible release marker to v8.18.8.

## Verification

- Cumulative Node test suite: 121 passed, 0 failed.
- JavaScript/MJS syntax checks: 27 files passed.
- Relative imports: 24 checked, 0 missing.
- Stylesheets: 7 checked, balanced braces.
- HTML: 35 IDs, 0 duplicates.
- ZIP integrity: checked after packaging.

This is a cumulative source overlay, not a complete CALLORIA application snapshot. It does not include the full application runtime, server-side services, all project assets, or Vercel configuration. A full Vite build, browser automation, assistive-technology testing and physical-device testing were not run in this workspace.
