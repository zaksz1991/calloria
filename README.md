# CALLORIA v8.18.8 — Mobile Modal Focus Containment

This cumulative overlay hardens keyboard and assistive-technology focus behaviour in the mobile **More destinations** dialog.

## What changes

When the dialog is open, any focus attempt that moves to a background application control is redirected back into the dialog. The remembered in-dialog control is used where it is still valid; otherwise focus moves to the first visible, enabled control. The Tab loop and focus guard share the same visibility rules, so disabled, hidden, inert, `aria-hidden`, negative-tabindex and CSS-hidden controls are not included as sequential focus stops.

The upgrade does not change business rules, recruitment scoring, customer records, work queues, permissions, authentication, Supabase, or external integrations.

## Package boundary

This is a cumulative overlay based on the v8.18.7 mobile-navigation enhancement chain. It updates the existing `index.html` release marker and mobile-navigation runtime, adds one small focus utility module and its regression tests, and retains the earlier mobile navigation, assessment and accessibility files present in the overlay chain.

It is not a complete source snapshot of CALLORIA. Preserve all application files and assets not listed in the package. Do not treat focused tests as a full production build or live deployment.
