# Source Review — CALLORIA v8.18.7

## Baseline

The v8.18.6 cumulative overlay was inspected, including its root `index.html`, mobile navigation runtime, modal DOM construction, focus trap, navigation inventory / search helpers, accessibility layer, stylesheets and regression tests.

The mobile More sheet had `role="dialog"`, `aria-modal="true"`, Escape-to-close, focus restoration and a Tab focus trap. However, the background `.app-shell.calloria-shell`, mobile dock, skip link and toast host were not made inert or hidden from assistive technology for the dialog's lifetime. A visual backdrop alone does not provide that interaction isolation.

## Change made

- Added `js/calloria-mobile-modal-isolation-core-v8187.mjs`.
- The helper snapshots each target's existing `inert` and `aria-hidden` state, applies background isolation, and returns an idempotent restoration function.
- Updated `js/calloria-mobile-navigation-v8176.js` to isolate the actual existing application shell, injected skip link, dock and toast host when opening the More sheet.
- The close path restores the exact captured state before focusing the previously active control.
- Added `calloria-mobile-modal-isolation-v8187.css` to lock background document scrolling and constrain touch overscroll to the sheet.
- Updated `index.html` to load the stylesheet and show release v8.18.7.
- Added 11 focused unit / integration-contract assertions and updated cumulative release-marker tests.

## Compatibility / safety

- The dialog sheet itself is not made inert.
- The five-item dock is isolated only while the modal is open; it is restored on every normal close path, including Escape, backdrop click, route selection and suppression during immersive / assessment states.
- Previous application `inert` and `aria-hidden` values are not overwritten permanently.
- No business data, scoring, recruitment state, customer records, permissions, API calls, Supabase settings or operational engines are changed.

## Limits

The package is an overlay based on the previous overlay chain, not a complete source snapshot. The full Vite project, browser runtime and device environment are not present in this workspace. The package tests are not a substitute for a full app build or real assistive-technology validation.
