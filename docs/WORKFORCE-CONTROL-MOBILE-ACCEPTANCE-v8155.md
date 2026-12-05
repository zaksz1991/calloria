# Workforce Control mobile acceptance — v8.15.5

At widths 320–760px:

1. Staff navigation starts collapsed; menu button exposes correct `aria-expanded`; Escape and outside click close it; closing restores focus when requested.
2. No page-level horizontal scrolling is introduced.
3. The four metric cards form a readable two-column layout.
4. All nine activity controls have touch targets of at least 44px.
5. Supervisor roster displays six labeled fields per row; labels continue to work after live roster replacement.
6. The roster can be read without horizontal scrolling.
7. Shift planning opens within the viewport, uses single-column paired date/time fields, and keeps Publish/Cancel reachable when scrolled.
8. Existing desktop navigation and table presentation remain available above 760px.
9. No auth, permissions, Supabase, clock-in/out, activity, or briefing workflow is reimplemented by the mobile enhancement.

Synthetic Playwright fixtures verify layout and client behavior. Production auth/data behavior and physical-device rendering still require a live deployment and real phones.
