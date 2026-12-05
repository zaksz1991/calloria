# Source inspection — v8.15.7 Routing Control

Inspected public source files at the CALLORIA repository's `main` branch:

- `routing-control.html`: static shell, login, staff nav, queue metric cards, claim/refresh action row, department queue container, assignment list, eligibility guidance.
- `styles/routing-control.css`: desktop two-panel routing view, four metric columns, two-column department queue tiles, compact rules grid, existing breakpoints.
- `js/routing-control-workbench.js`: Supabase password authentication; `whoami`, `queues`, and `claim_next` API calls; permission-scope department filtering; live queue metrics and oldest-wait calculation; recent claim renderer; claim success handoff to Agent Desk.

The route HTML exposes a small topbar nav with three destinations plus sign-out. The mobile enhancement converts that nav to an accessible collapsed menu. The page already contains queue and assignment sections; responsive CSS reflows them without replacing the renderers or API behavior.

## Source contracts validated by the Vite gate

- Required HTML entry: `routing-control.html`.
- Required existing sources: `styles/routing-control.css`, `js/routing-control-workbench.js`.
- Workbench markers: `api('queues')`, `api('whoami')`, `api('claim_next')`, `renderQueues()`, `renderClaims()`, and the existing claim/refresh event handlers.

## Scope exclusions

No edits are made to authentication, permission maps, shift presence, capacity, queue priority, aging, eligibility, Edge Function requests, customer data or database schema. The injected runtime only manages navigation state and keyboard/pointer dismissal. The CSS only changes layout and touch sizing.

Source URLs:
- https://raw.githubusercontent.com/zaksz1991/calloria/main/routing-control.html
- https://raw.githubusercontent.com/zaksz1991/calloria/main/styles/routing-control.css
- https://raw.githubusercontent.com/zaksz1991/calloria/main/js/routing-control-workbench.js
