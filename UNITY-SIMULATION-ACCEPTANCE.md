# CALLORIA Unity 6 simulation acceptance — v8.20.25

| Test | Expected result |
|---|---|
| Applicant enters workplace | Applicant route remains available for orientation and recruitment/training-area preview. |
| Applicant approaches station 3 or 4 | Employee-only access gate runs before inbound or outbound practice can start. |
| Employee uses station 3 | Unity starts the four-turn delayed-delivery Inbound Customer Care practice. |
| Employee uses station 4 | Unity starts the five-turn outbound service-recovery callback practice. |
| Inbound exercise | Privacy/identity, empathy, verified investigation and resolution are assessed. |
| Outbound opening | Employee identifies self and organisation, gives genuine callback purpose and asks whether time is convenient. |
| Outbound privacy | No account or service detail is disclosed before approved identity verification. |
| Outbound investigation | Confirmed service facts are separated from unknowns; no invented appointment time is allowed. |
| Outbound offer | Optional status, price and terms are made clear without pressure or false claims. |
| Outbound refusal | Refusal is honoured; pitch stops and contact preference is directed to the approved process. |
| Feedback | Each decision displays a competency-specific coaching explanation. |
| Scoring | Each practice scenario produces a bounded 0–100 score; 75 is a practice threshold only. |
| Repeat | Player can repeat a scenario; scores are not retained as authoritative player records. |
| Browser bridge | Only the two allow-listed scenario IDs and bounded score fields are forwarded. |
| Completion navigation | Inbound returns to Inbound Customer Care; outbound returns to Outbound Campaigns. |
| Access control | Non-hired applicant cannot launch either employee-only scenario. |
| Movement | Player movement and station scanning pause while either exercise is open. |
| Mobile | Touch movement/look and touch-based practice answers remain usable on a phone viewport. |
| Business records | No telephony, CRM, customer profile, campaign activity, QA, OJT, trainer, certification, XP, salary or employment record is created. |
| Fallback | Missing/invalid Unity Web player continues to use the existing Three.js workplace unless Unity is explicitly required. |

## Required Unity Editor checks

- Open with Editor `6000.3.30f1` and resolve Input System `1.20.2`.
- Verify no C# compile errors or missing script references.
- Build WebGL using `CALLORIA → Build → Build Web Player for Vercel`.
- Verify all four WebGL player artifacts and the manifest.
- Test employee and applicant access contexts.
- Complete both practice scenarios using keyboard and touch inputs.
- Verify correct operational panel routing after each completion.
- Verify Unity exit/re-entry and the Three.js fallback.
- Test on physical Android/iOS browsers as well as desktop browsers.

Unity C# compilation, WebGL build, live deployment, device QA and full CALLORIA repository CI are not proven by source-level contract tests.
