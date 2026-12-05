# v8.15.1 — Agent Desk navigation and composer

## Added

- Mobile navigation toggle, with `aria-controls`, `aria-expanded` and descriptive accessible labels.
- Focus moves into the menu when opened and returns to the toggle on Escape.
- Navigation closes on Escape, outside pointer interaction, and link/button activation.
- Native menu stays visible in its original horizontal desktop form; for compact desktops (901–1440px) it wraps cleanly instead of widening the document.
- Manual work-item dialog uses a constrained mobile viewport and an internal scroll surface.
- Mobile composer form fields become a single column, preserve 16px input text sizing, and use touch-sized controls.
- Submit button and status are moved to a separate action footer while the dialog is open on mobile. The button is explicitly bound to the original form with the HTML `form` attribute, preserving its existing submit handler.
- Runtime restores the original submit/status placement when the viewport returns to desktop width.

## Unchanged

- Supabase authentication and session handling.
- Agent Desk server function and API contract.
- Department permissions and staff roles.
- Work-item validation, create/claim/transition/wrap-up handlers.
- CRM and Case Desk references.
- External channel provider inboxes.

## Scope

Only `agent-desk.html` receives the new CSS/runtime through the Vite HTML transform. No database migration, environment variable or new application dependency is introduced.
