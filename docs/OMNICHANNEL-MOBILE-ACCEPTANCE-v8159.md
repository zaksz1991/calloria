# Omnichannel Inbox Mobile Acceptance — v8.15.9

1. At widths up to 760px, staff navigation is collapsed behind a 44px+ control; links open in a vertical drawer within the header.
2. Escape closes navigation and restores focus to its trigger. Selecting a navigation destination closes the menu.
3. The queue is the initial mobile view. A selected thread/conversation switches to a detail-only view.
4. The detail view has a visible Back to conversations action. The back action restores list view and focus to the selected item/search.
5. At widths above 760px, both list and detail panels remain visible and the mobile menu/back control remain hidden.
6. The composer stays in normal document flow; no fixed action bar obscures the textarea, policy notice, consent controls or send button.
7. Inputs and textareas use phone-friendly text sizing; primary controls target at least 44px height.
8. All five channel pages must remain free of horizontal document overflow at 320px, 360px, 390px, 430px and supported tablet/desktop viewports.
9. Authenticated access, contact routing eligibility, provider status, consent, opt-out, message-window and delivery restrictions remain unchanged.
10. Acceptance for production additionally requires a full Vite build, Vercel deployment verification, live authenticated testing and physical Android/iPhone checks.
