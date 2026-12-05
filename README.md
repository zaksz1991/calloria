# CALLORIA v8.18.3 — Assessment Keyboard Focus Management

A cumulative mobile and accessibility enhancement overlay for CALLORIA.

## New behaviour

When a candidate activates the existing assessment advance control with a keyboard or assistive technology, and the current question actually changes, focus moves to the new question heading. Validation failures leave the current focus in place. The heading receives `tabindex="-1"`, so it can be focused programmatically without becoming another Tab stop.

The v8.18.2 status-announcement layer suppresses the duplicate question announcement during this keyboard focus transition, including its delayed confirmation. Validation announcements remain active. Mouse and touch activation do not trigger the focus transfer.

## Cumulative features included

- v8.17.6 mobile navigation and More destinations sheet.
- v8.17.7 mobile assessment layout and touch targets.
- v8.17.8 accessibility styling and status region, with the v8.17.9 CSS-import correction.
- v8.18.1 virtual-keyboard / sticky action-rail coordination.
- v8.18.2 assessment selection, question-change and validation feedback.
- v8.18.3 keyboard focus transition between assessment questions.

## Package scope

This is a cumulative enhancement overlay, not a complete replacement for the CALLORIA application. Core application modules, CRM/operations engines, 3D assets, base styles, package manifest, Vite configuration, deployment settings and credentials remain in the existing project. No new dependency, API, database migration, environment variable, storage write or network call is introduced.
