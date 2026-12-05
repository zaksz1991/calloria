# Mobile Activation Acceptance Matrix — v8.14.1

## Route coverage

The shared mobile CSS/runtime must be injected into all 20 configured HTML application routes. The Vite plugin checks the configured count and required assets during configuration resolution.

| Route | Page | Core workflow to test |
|---|---|---|
| 1 | `index.html` | Launch, guest entry, 3D workplace, touch movement, station interaction |
| 2 | `customer-care.html` | Customer care navigation, forms, product/service cards |
| 3 | `case-desk.html` | Case search, case details, notes and actions |
| 4 | `customer-360.html` | Customer profile, history, facts and tabs |
| 5 | `agent-desk.html` | Agent worklist, active interaction and wrap-up |
| 6 | `workforce.html` | Shift, attendance, workforce cards and actions |
| 7 | `performance.html` | Scorecards, promotion evidence and reports |
| 8 | `sales-desk.html` | Sales contact work and outcome recording |
| 9 | `support-router.html` | Routing forms, channel/product choices |
| 10 | `routing-control.html` | Routing rules, controls and tables |
| 11 | `voice-simulator.html` | Customer transcript, reply, voice controls and completion |
| 12 | `whatsapp-inbox.html` | Thread list, thread detail and reply composer |
| 13 | `email-inbox.html` | Message list, message detail and reply composer |
| 14 | `live-chat-inbox.html` | Queue, active conversation and reply controls |
| 15 | `social-inbox.html` | Social conversation list and response controls |
| 16 | `voice-console.html` | Call controls, customer context and disposition |
| 17 | `sms-inbox.html` | SMS thread, composer and consent controls |
| 18 | `operations-intelligence.html` | Filters, metrics, tables and charts |
| 19 | `knowledge-operations.html` | Knowledge search, article reading and related actions |
| 20 | `asset-inspector.html` | Model report, diagnostics and long paths |

## Device/viewport matrix

Run every route at each width below in portrait and landscape.

| Viewport | Width target | Pass criteria |
|---|---:|---|
| Small phone | 320 CSS px | No clipped controls or content; all primary actions reachable |
| Compact phone | 360 CSS px | Navigation, forms and cards fit |
| Standard phone | 390 CSS px | No overlap; readable content; usable touch targets |
| Large phone | 430 CSS px | Layout remains balanced; no stretched controls |
| Tablet portrait | 768–820 CSS px | Tablet layout uses available space without desktop overflow |
| Tablet landscape | 1024 CSS px | Navigation and workspaces remain usable |
| Desktop | 1280+ CSS px | Existing desktop layout remains intact |

## Mandatory functional checks

- Application navigation opens and closes; Escape closes it; choosing a route closes it.
- Bottom navigation remains scrollable without covering page actions.
- Every primary button is visible, reachable and responds to a tap.
- Recruitment application fields, aptitude answers, Next/Back, practical call, offer and onboarding can be completed.
- Inbound/outbound queues, call controls, CRM lookup, case resolution, callback and wrap-up can be completed.
- Email/live chat/social/SMS composers remain visible when the phone keyboard opens; send/reply actions remain reachable.
- Supervisor queue actions, QA reviews, filters and career/performance actions work.
- Modals/dialogs scroll internally and can always be dismissed.
- Tables may scroll inside their own wrappers; the page itself must not require unintended horizontal scrolling.
- 3D movement controls do not overlap station dialogs or operating-system safe areas.

## Evidence to close the mobile milestone

1. Vercel preview URL and successful deployment/build record.
2. Screenshot for every route at 390px portrait and 844px landscape.
3. Console output from `window.__CALLORIA_MOBILE_AUDIT__` for every route, with `horizontalOverflow: false` except explicitly approved internal table scrollers.
4. Recorded completion of each route's primary workflow.
5. Physical Android and physical iPhone results, or documented device-lab evidence.
6. No clipped content, overlapping fields/buttons, hidden navigation, inaccessible dialogs, or keyboard-obscured actions.

A CSS injection test or a green unit suite alone does not close this milestone.
