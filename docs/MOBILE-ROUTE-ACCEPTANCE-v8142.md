# Mobile route acceptance matrix — v8.14.2

This is the required QA matrix. A CSS change or passing unit test does not close a route. Run each route on an actual browser after a Vercel preview deployment.

## Required viewport set

| Profile | CSS viewport | Orientation |
|---|---:|---|
| Small phone | 320 × 740 | Portrait |
| Standard phone | 360 × 800 | Portrait |
| iPhone-class phone | 390 × 844 | Portrait |
| Large phone | 430 × 932 | Portrait |
| Landscape phone | 844 × 390 | Landscape |
| Tablet portrait | 768 × 1024 | Portrait |
| Tablet landscape | 1024 × 768 | Landscape |
| Desktop reference | 1365 × 900 | Landscape |

## Route-by-route checks

| Route | Required mobile checks |
|---|---|
| `/` | Launch actions, guest/optional account, live stats, sponsor panel and career entry fit; More drawer opens; no control obscured. |
| `/` — recruitment | Application labels/fields, validation, aptitude question and all answer options fit; Back/Next/Submit remain visible; candidate progress does not cover answers. |
| `/` — practical call | Customer statement, transcript, agent response, consent/help, finish and review actions remain usable with keyboard open. |
| `/` — 3D workplace | Canvas fills available viewport; joystick, look area, run and Use controls do not overlap; station panel scrolls independently; exit remains reachable. |
| `/` — agent operations | Inbound/outbound queue, customer panel, CRM, knowledge base, wrap-up and supervisor request fit as stacked work panels; no hidden primary action. |
| `/` — career/management | KPI cards, QA reviews, workforce, coaching and promotion actions remain readable; secondary views accessible through More. |
| `/customer-care.html` | Header menu, product list, topic chips, assistant conversation, input and Send action fit with keyboard visible. |
| `/case-desk.html` | Case filters, case queue, ownership, record, notes, timeline and follow-up actions fit; tables scroll internally. |
| `/customer-360.html` | Customer summary, account/product/service history, case tabs and actions stack without horizontal page overflow. |
| `/agent-desk.html` | Header links open from menu; queue, interaction and tools stack; queue has bounded scroll; customer controls and wrap-up are reachable. |
| `/workforce.html` | Shift card, attendance, activity options, clock actions, briefings and schedule data fit; buttons remain at least 44px high. |
| `/performance.html` | Metrics, career target, promotion exam action, scorecards, review history and coaching stack; tables scroll inside their wrappers. |
| `/sales-desk.html` | Contact/campaign list, customer details, consent, dial outcomes and sales actions fit; no horizontal page overflow. |
| `/support-router.html` | Product, language, topic and urgency selectors, enquiry fields and submit action fit. |
| `/routing-control.html` | Channel routing, skill/department filters, queue details, priority and save controls fit and are keyboard accessible. |
| `/voice-simulator.html` | Customer dialogue, transcript, audio playback, agent reply, hold/transfer/escalation and wrap-up remain visible. |
| `/whatsapp-inbox.html` | Thread list, message history, opt-out state, reply composer and send controls remain reachable. |
| `/email-inbox.html` | Message list, subject/body, reply composer, attachments and send controls fit; message list scrolls independently. |
| `/live-chat-inbox.html` | Queue, active thread, transcript, typing area and response actions fit; keyboard does not cover composer. |
| `/social-inbox.html` | Platform/channel filters, thread, conversation context, reply and moderation actions fit. |
| `/voice-console.html` | Live/simulated queue, call controls, customer panel, transcript, wrap-up and QA indicators fit. |
| `/sms-inbox.html` | Thread list, message, segmentation estimate, consent/STOP state and reply action fit; text wraps without clipping. |
| `/operations-intelligence.html` | Date filters, KPI cards, charts and tables stack; tables scroll within their own containers. |
| `/knowledge-operations.html` | Search, article list, article reader, version/evidence and publish controls fit. |
| `/asset-inspector.html` | GLB status, model list, load errors, long paths and diagnostics fit; no oversized panel covers navigation. |

## Pass conditions for every route

- No document-level horizontal overflow. Intentional internal table/list scrolling is allowed only inside a labelled, usable scroll container.
- No overlapped, clipped or off-screen primary controls.
- Every primary button is visible and usable; touch targets are at least 44 CSS pixels high/wide where appropriate.
- Forms remain usable with the on-screen keyboard open; focused fields and submit/reply actions remain reachable.
- Dialogs fit the visible viewport and can be dismissed.
- Text remains readable without relying on pinch zoom.
- Both portrait and landscape remain functional.
- Navigation remains usable; no route or action is lost when the simulator sidebar collapses.

## Evidence required to close the milestone

1. Screenshot of each route at 390px portrait and 844×390 landscape.
2. Saved `window.__CALLORIA_MOBILE_AUDIT__` JSON from every route at each phone width.
3. Completed key workflows: recruitment, aptitude, practical call, hired shift, inbound, outbound, CRM, digital interaction, wrap-up, supervisor/QA and career progression.
4. Physical Android and iPhone checks, or a documented device-lab equivalent.
5. Full repository tests, Vite production build, post-build artifact audit and successful Vercel preview deployment.

Do not describe the product as fully mobile-responsive until this evidence exists.
