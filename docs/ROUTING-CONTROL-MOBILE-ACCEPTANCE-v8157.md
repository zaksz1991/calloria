# Routing Control mobile acceptance — v8.15.7

1. At widths of 760 CSS px and below, the staff nav is collapsed behind a Menu/Close button; desktop nav remains visible above that breakpoint.
2. The menu exposes `aria-expanded`, `aria-controls`, a clear accessible label, and at least 44px nav targets.
3. Escape closes the menu and restores focus to its trigger. Choosing a nav destination or clicking outside closes it.
4. No tested phone, tablet, landscape or desktop viewport has document-level horizontal overflow.
5. Queue totals remain a two-column metric grid on phones; claim and refresh controls each occupy a full, reachable row.
6. Department queue cards stay individually readable; assignment records stack with their Agent Desk link available.
7. Routing eligibility, priority, capacity, assignment, permissions, authentication and API behavior are not reimplemented or bypassed by the mobile layer.
8. Existing desktop two-column content layout remains intact.
