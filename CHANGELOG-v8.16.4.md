# Changelog — v8.16.4

## Customer Care mobile experience

- Mobile opens directly into the Customer Care assistant rather than placing the product directory ahead of the conversation.
- Added an accessible mobile header menu for the existing support-router, staff case desk and simulator links.
- Added a dedicated Products & Privacy view with a return control; desktop still shows the original two-column page.
- Added mobile shortcuts that invoke the original support-case create and private case-tracking controls.
- Hid the duplicate case-action row only on mobile after exposing the same actions in the mobile shortcut bar.
- Kept the existing conversation log, topic prompts, answer references, copy action and enquiry composer intact.
- Improved message wrapping, mobile form sizing, safe-area spacing and narrow-screen controls.
- Made the support-case dialog scroll within the viewport and stack optional contact fields.
- Fixed an optional-contact label visibility issue: the original label's grid display could visually override its `hidden` attribute. The v8.16.4 CSS explicitly preserves the hidden state until the visitor selects an email or phone follow-up method.
- Kept the original consent and privacy wording visible and scrollable; the submit action remains reachable after dialog scrolling.

## Build integration

- Added the new Customer Care page plugin after Operations Intelligence in the Vite plugin sequence.
- Carried forward the v8.16.3 Operations Intelligence auth-header validator fix. Quoted and unquoted header property names are accepted, but the token must remain `session.access_token` in a Bearer authorization header.
- The new plugin validates actual page/workbench/engine contracts before injecting assets only into `customer-care.html`.

## Explicitly unchanged

No changes to `customer-care-workbench.js`, `customer-care-engine.js`, `case-desk-engine.js`, Supabase functions, database tables, RLS, authentication, message redaction, trusted-host filtering, contact consent rules, case validation, or one-time private access-code handling.
