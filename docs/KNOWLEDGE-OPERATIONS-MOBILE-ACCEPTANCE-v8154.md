# Knowledge Operations mobile acceptance — v8.15.4

## Phone (320–760px)
- Header has a one-tap menu; links are in a two-column mobile menu.
- Escape closes the menu and restores focus to its toggle.
- Records list is the initial workspace view.
- Selecting a record hides the list and shows the editor with a visible Back to knowledge records control below the sticky header.
- Back restores the list and returns focus to search.
- New record and New revision enter editor view when those controls are available to the user's role.
- Form fields stack in one column, including JSON tasks and announcement scheduling fields.
- Form controls use 16px text and touch-sized minimum heights.
- Review/publication actions remain in normal document flow at the end of the form; they do not cover editable fields.
- Staff notices and briefing form remain accessible.
- No horizontal overflow at 320, 360, 390 or 430 CSS pixels.

## Tablet and desktop
- 768px, 844px landscape and 900px retain stacked original page panels without overflow.
- From 1024px upward, the desktop navigation and dual-panel workspace remain visible.
- Selecting a record on desktop does not collapse either panel.

## Safety and data
- No new network calls, browser storage, Supabase client calls or authentication handlers.
- Draft, review, publish and retire controls remain governed by the existing workbench role logic.
- The UI must preserve the publication notice: saving/submitting a draft does not change customer-facing answers.
