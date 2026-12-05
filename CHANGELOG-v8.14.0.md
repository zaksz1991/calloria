# v8.14.0 — Mobile-First Interface Rebuild

- Added a Vite HTML plugin that injects the same responsive stylesheet and runtime into every configured HTML entry.
- Added shared layout rules for phone, tablet, short-landscape and narrow-phone widths.
- Converted the main simulator sidebar into a horizontally scrollable bottom navigation dock on phone-sized viewports.
- Added an accessible collapsible menu for staff/customer pages with long header navigation.
- Added safe-area handling for notched devices and visual viewport height tracking.
- Added responsive grid collapse for recruitment, assessment, queue, CRM/case, digital, voice, supervisor, QA, performance, workforce and customer-care workspaces.
- Added 44px touch target rules, iOS form font sizing, responsive table wrappers and focus-visible styling.
- Added a browser-side horizontal-overflow diagnostic as `window.__CALLORIA_MOBILE_AUDIT__`.
- Added five focused integration/coverage tests.

This release does not claim full mobile acceptance. Real browser and device validation remains required.
