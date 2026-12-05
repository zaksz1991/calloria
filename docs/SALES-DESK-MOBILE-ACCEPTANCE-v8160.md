# Sales Desk Mobile Acceptance — v8.16.0

At widths up to 900px:

1. Staff navigation is collapsed behind a 44px minimum touch target and can be dismissed by Escape/outside click; focus returns to the menu toggle.
2. Initial authenticated workspace presents the opportunity pipeline without the create form or detail panel competing for width.
3. New Opportunity opens the existing form; paired fields stack; controls remain touch-readable.
4. Successful opportunity selection is inferred from the original `#opportunity-detail` native hidden state and moves to Detail.
5. Back to opportunities restores Pipeline and focus to the selected queue card where present.
6. Product recommendations, next-stage controls, follow-up scheduling/completion and audit trail are visible in a single scrollable detail view.
7. Product portfolio is collapsed by default and explicitly expandable.
8. No horizontal page overflow at supported phone/tablet sizes.

Above 900px, original 3-panel grid, visible nav and product portfolio remain. Existing business logic, permissions and consent rules must remain authoritative.
