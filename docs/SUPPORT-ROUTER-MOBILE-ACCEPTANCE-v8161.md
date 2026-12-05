# Support Router Mobile Acceptance — v8.16.1

## Phone/tablet (<=900px)

1. Top navigation is hidden until the menu toggle is activated; the toggle exposes correct `aria-expanded` and `aria-controls` values.
2. Escape closes the menu and restores focus to the toggle; outside click and choosing a nav destination close the menu.
3. Guest shortcuts scroll to the existing support request form and private status checker and focus their first appropriate control.
4. All six RuffNeck platform buttons remain visible, two per row on narrow portrait screens, and expose `aria-pressed` correctly.
5. When the original platform renderer replaces its button elements after a selection, focus returns to the recreated matching product button.
6. Input text is at least 16px; subject, summary, language and intent controls fit viewport width.
7. Consent remains a real native checkbox and is not hidden or replaced; submit remains reachable after scrolling the explanatory content.
8. Side guidance, privacy/safety copy and status form stack without horizontal overflow.
9. Generated one-time access code wraps within the result panel and remains selectable/copyable.

## Desktop (>900px)

- Original header navigation is visible; mobile menu and quick actions are hidden.
- Original two-column request form + side information layout remains.
- Six platform buttons use the original three-column grid.
- Private tracking remains a three-column form.

## Invariants

- No request API behavior, validation, redaction, consent requirement, routing data, private status token semantics or contact-detail collection changes.
