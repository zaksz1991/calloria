# FLOORSHIFT 3D / CALLORIA v8.15.2

## Case Desk + Customer 360 mobile workflow

This is the next targeted mobile upgrade after Agent Desk v8.15.1.

### Main improvements

- Case Desk: mobile navigation, focused case-detail mode, return-to-queue control, and full-width case handling controls.
- Customer 360: mobile navigation, focused customer-profile mode, return-to-search control, single-column CRM sections, and phone-safe native dialogs.
- Desktop keeps the original two-panel Case Desk and CRM layouts.
- No Supabase, authentication, permission, business-rule or database changes.

### Start here

1. `INSTALL-GITHUB-v8.15.2.md`
2. `VERIFICATION-v8.15.2.md`
3. `CHANGELOG-v8.15.2.md`
4. `docs/CASE-CRM-MOBILE-ACCEPTANCE-v8152.md`
5. `TEST-RESULTS-v8.15.2.txt`

### Files added

- `build/calloria-case-crm-mobile-v8152.mjs`
- `public/calloria-case-crm-mobile-v8152.css`
- `public/calloria-case-crm-mobile-v8152.js`

The root `vite.config.js` is updated to register this page-scoped layer after Agent Desk v8.15.1. It injects the new assets only on `case-desk.html` and `customer-360.html`.

### Package status

Cumulative targeted overlay, not a complete repository replacement. It retains v8.15.1 code/evidence and requires the previously installed v8.15.0/v8.14/core project files. Browser verification uses synthetic fixtures; production build/deployment and physical-device tests remain outstanding.
