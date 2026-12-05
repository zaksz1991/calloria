# Verification — FLOORSHIFT 3D v8.16.0

## Automated checks

- Node plugin/integration tests: **12/12 passed**.
- Chromium viewport cases: **8/8 passed**.
- Viewports: 320x740, 360x800, 390x844, 430x932, 844x390, 768x1024, 1024x768, 1280x800.
- CSS parser errors: **0**.
- `node --check` for Vite config, plugin and mobile runtime: **passed**.
- ZIP integrity: **passed**.

Mobile checks cover Pipeline / Create / Detail view switching, native-hidden selection observer, Back-to-pipeline focus, navigation open/Escape dismissal/focus return, portfolio collapse/expand, recommendation and follow-up touch controls, horizontal overflow and JS runtime errors. Desktop checks ensure all three original panels, nav and portfolio remain visible and mobile controls are hidden.

## Source validation

The source contract is based on the current public `sales-desk.html` markup and `js/sales-desk-workbench.js` workflow: the workbench creates opportunity cards in `renderList()`, responds to selection through `selectOpportunity(id)`, changes `#opportunity-detail.hidden` in `renderDetail()`, and runs separate functions for recommendation presentation, pipeline stage changes and consent-verified follow-up scheduling. The added runtime observes that existing `hidden` state; it does not replace the underlying selection or server operation.

## Not performed

- No complete repository checkout/dependencies were available in this package workspace; a full `npm run build` / Vite production build was not run.
- No GitHub Actions or Vercel deployment was triggered.
- No live Supabase authentication, role scopes, Edge Function requests, opportunity creation, recommendation mutation, consent lookup or follow-up scheduling was executed.
- No physical Android/iPhone testing was performed.

Browser checks use a synthetic fixture based on inspected source structure. They verify the responsive presentation layer and integration contracts, not the complete production application.
