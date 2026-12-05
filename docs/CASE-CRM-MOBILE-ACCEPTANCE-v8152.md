# v8.15.2 Case Desk + Customer 360 mobile acceptance

## Responsive range

- Primary phone widths: 320, 360, 390 and 430 CSS pixels.
- Landscape phone smoke case: 844 × 390.
- Tablet: 768 × 1024.
- Compact desktop: 1024 × 768.
- Desktop: 1440 × 900.
- At 900px and below, the workspace navigation is a toggle and the primary workflow is single-column. At 901px and above, desktop navigation/workspace structures remain available.

## Case Desk

- Navigation opens/closes with a button exposing `aria-expanded` and `aria-controls`.
- Escape closes the menu and restores focus to the toggle.
- Selecting a queue card opens the focused case-detail view on mobile.
- The case queue and its duplicate filter/header controls are hidden while a case is open.
- “Back to case queue” restores the list and focuses the selected card.
- Case description, customer contact block, timeline, status and department controls, public progress message, internal note, assignment and save action fit the viewport width.
- If the existing workbench asynchronously redraws or selects a case, the mobile selected-case state follows the real DOM state.
- Desktop keeps the queue and detail panels visible together.

## Customer 360

- Navigation opens/closes with a button exposing `aria-expanded` and `aria-controls`.
- Escape closes the menu and restores focus to the toggle.
- Search and results are shown before selection.
- After a customer profile becomes visible, mobile switches to a focused profile view and hides the duplicate heading/search column.
- “Back to customer search” restores the search panel and focuses its input.
- Contact details, consent controls/history, linked identities, interaction timeline and portfolio cards are single-column and wrap long values.
- New-contact, identity-link, identity-verification and interaction dialogs remain within the mobile viewport, use internally scrollable content and keep primary actions reachable.
- Input text remains at least 16px to avoid browser zoom-on-focus on common mobile browsers.
- Desktop keeps the CRM search/sidebar and profile visible together.

## Non-regression

- No authentication, permissions, database, Edge Function, RLS, customer-consent, CRM, case-management or work-item business logic is altered by the new layer.
- No horizontal document overflow at the tested viewport sizes.
- The v8.15.2 plugin is injected only into `case-desk.html` and `customer-360.html`.
- Existing page stylesheets and workbench scripts are required and validated, not overwritten.

## Evidence status

The 164 Chromium assertions are run against synthetic HTML fixtures that reproduce the inspected page selectors and relevant base layout. They do not constitute live production route, Supabase integration or physical-device certification. See `TEST-BROWSER-SMOKE-v8.15.2.json` and the `evidence/` screenshots.
