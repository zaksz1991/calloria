# v8.15.8 — Voice Practice Studio Mobile

- Adds compact, keyboard-accessible navigation for the staff voice-practice page.
- Keeps the conversation transcript as the main mobile work surface.
- Adds an in-flow mobile Coach Actions trigger before the transcript and bottom-sheet for the existing optional response wording, action grid and security reminder.
- Hides the coach trigger when the original workbench disables all actions, such as while on hold or after call completion.
- Reflows scenario setup, caller identity, call controls, after-contact work, score criteria and local session history.
- Explicitly preserves the HTML `hidden` state for login/workspace, after-contact-work and score panels whose component classes define custom display modes.
- Preserves wide-screen layout and the original Voice Practice workbench/engine behavior.
- Adds a page-scoped Vite integration gate and synthetic browser regression coverage.
- Carries forward the existing v8.15.3 Case/CRM build-gate correction and v8.15.7 Routing Control layer.
