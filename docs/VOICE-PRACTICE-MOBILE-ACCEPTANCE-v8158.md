# Voice Practice Studio mobile acceptance — v8.15.8

1. The staff navigation collapses at 760 CSS px and below; the desktop navigation is restored above that width.
2. Mobile navigation has a named trigger, `aria-controls`, `aria-expanded`, 44px targets, Escape dismissal, outside-click dismissal and focus restoration.
3. The live customer transcript remains the primary full-width work surface on phones.
4. Scenario controls, call status, caller profile and call-state controls reflow without horizontal overflow.
5. While a practice action is enabled, an in-flow mobile Coach Actions trigger appears between call controls and the transcript without covering conversation content, and opens a bottom-sheet containing the existing response wording textarea, action buttons and security reminder.
6. The coaching sheet supports close button, backdrop click, Escape, focus restoration and keyboard focus containment.
7. Selecting an existing action closes the sheet after the original workbench action handler runs; it does not add new action, scoring, call or telephony behavior.
8. When the original workbench disables all actions (for example on hold or after completing a call), the mobile Coach Actions trigger hides itself.
9. Login/workspace, ACW and score panel visibility follows the existing HTML `hidden` state, including after class-based layout rules apply.
10. After-contact work, score review, criteria and local practice history stack vertically and remain scrollable.
11. The desktop coach panel remains in normal document flow and the original two-column call layout is restored at wide widths.
12. Supabase sign-in, Agent Desk authorization, scenario generation, customer TTS, scoring rules, safety gates and browser-local history remain exclusively in the existing workbench/engine.
