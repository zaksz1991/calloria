# Agent Desk mobile acceptance — v8.15.1

## Navigation

- At widths up to 900px, the page shows a single menu control beside the CALLORIA brand.
- Destination links are collapsed initially and exposed only when the menu is opened.
- Opening the menu announces `aria-expanded=true` and places keyboard focus on the first destination.
- Escape closes the menu and returns focus to the toggle.
- Activating a link/button or clicking outside closes the open menu.
- Menu links remain vertically scrollable when the device viewport cannot show all destinations.
- Above 900px the toggle is removed and the normal horizontal navigation is restored. At 901–1440px links may wrap to prevent horizontal page overflow.

## Manual interaction composer

- The existing native `dialog`, `form`, validation and submit handler remain in use.
- On mobile, the dialog fits inside the viewport with safe-area spacing.
- The form fields scroll in their own area; paired controls stack vertically.
- Inputs/selects/textareas use at least 16px text and 48px minimum height.
- The action footer remains separate from the scrolling content. It contains the existing status target and the existing submit button.
- The submit button uses `form="new-item-form"` while reparented, preserving native form submission semantics and the existing JavaScript handler.
- Returning to desktop width restores status and submit button to the original form structure.

## Non-functional boundaries

The upgrade must not call external APIs, create Supabase records by itself, bypass authentication, modify permissions, or change any Agent Desk state transition. Only the Agent Desk page receives these assets.
