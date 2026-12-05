# v8.15.7 — Routing Control Mobile

- Adds an accessible collapsed navigation for the routing staff page.
- Reflows queue metrics, claim/refresh actions, department queue tiles, recent claims and routing rule cards for mobile.
- Adds 44px+ navigation and primary-action targets, safe-area padding and small-phone adaptations.
- Preserves existing authentication, permission checks, shift/skill/channel/language eligibility, capacity, fairness, and Edge Function workflows.
- Adds an entry-scoped Vite plugin that validates the current HTML/workbench contracts and injects only into `routing-control.html`.
- Carries forward the corrected v8.15.3 Case/CRM validator.
