# Mobile acceptance matrix — v8.14.0

Run every row at 320, 360, 390 and 430 CSS px in portrait and landscape, plus tablet portrait/landscape and desktop.

| Screen / workflow | Required pass conditions |
|---|---|
| Game launch | Guest/account actions, launch buttons, statistics and footer fit; no clipped copy |
| 3D workplace | Canvas fills viewport; touch controls remain separated from workstation panels; no accidental page scroll |
| Recruitment application | All fields visible, labels readable, select controls usable, submit reachable |
| Aptitude assessment | Full question readable; every option selectable; Next/Back visible and tappable; progress does not overlap answers |
| Practical call assessment | Customer statement, agent response, transcript, help and completion controls remain reachable |
| Employment offer | Offer details wrap correctly; accept/decline actions visible |
| Onboarding / career | Checklist and career information stack without overlap; action buttons reachable |
| Main operations navigation | Bottom dock scrolls; active view is identifiable; content is not covered by dock |
| Inbound queue | Contact rows wrap; accept/hold/transfer/escalate actions fit |
| Outbound / dialler | Contact, attempt, callback and opt-out information readable; controls do not overflow |
| CRM / case records | Case metadata and notes wrap; timelines stack; action controls visible |
| Knowledge base | Search, article content and related actions fit |
| Voice simulator / console | Customer transcript and response area usable; action row wraps; no hidden controls |
| Email | Message list and composer stack; text entry and send controls reachable |
| Live chat / social / WhatsApp / SMS | Threads, transcripts and composer adapt; keyboard does not hide send/reply controls |
| Supervisor / QA | Queue, risk, review and coaching panels stack; metrics remain readable |
| Performance / career | Scorecards, promotion evidence and exam actions remain accessible |
| Workforce | Shift cards, briefings, attendance and activity buttons stack |
| Operations intelligence | Charts/tables scroll in their own containers; filters wrap |
| Customer care / support router | Product cards and support forms stack; header menu works |
| Asset inspector | Model report and diagnostics readable; long paths wrap or scroll locally |

## Evidence required to close the milestone

- Screenshot per route at 390px portrait and 844px landscape.
- A viewport audit result showing `horizontalOverflow: false` on every route, except intentional internal scroll containers.
- Recorded taps for all primary buttons and form submissions.
- At least one physical Android device and one physical iPhone test, or a documented device-lab equivalent.
- Full production build, existing regression suite and successful Vercel preview deployment.
