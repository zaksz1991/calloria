# CALLORIA Unity 6 simulation acceptance — v8.20.31

## Voice roleplay booth

- [x] Adds a separate in-world Voice Roleplay Booth at station 12.
- [x] Requires the existing hired-employee access gate for station 12.
- [x] Provides a four-turn synthetic inbound conversation about account access and course-payment status.
- [x] Uses browser speech synthesis for the simulated customer voice when available.
- [x] Starts microphone recognition only after the employee explicitly selects Start Listening.
- [x] Offers text entry and a native touch keyboard fallback when recognition is unsupported or permission is denied.
- [x] Displays the recognised transcript for correction before submission.
- [x] Scores with a transparent local phrase checklist; no AI semantic assessment is claimed.
- [x] Clears the active transcript on exit and stores only bounded scenario/score feedback in the existing supplementary Unity practice history.
- [x] Uses the existing 75/100 practice threshold; the score is not an official OJT result.
- [x] Stops browser speech recognition and synthesis when the world is exited or the practice is closed.

## Privacy and authority boundary

- [x] No audio recording or audio upload is implemented by the CALLORIA adapter.
- [x] Browser speech recognition may process microphone audio through the browser-selected speech provider; this is disclosed before use.
- [x] No transcript or free-text response is persisted.
- [x] No live call, CRM case, production QA record, customer KPI, salary, incentive, trainer approval or certification is created.
- [x] Required OJT modules and the existing trainer-review gate remain unchanged.

## Still required before release

- [ ] Compile the complete Unity project in Editor `6000.3.30f1` with Web Build Support and Input System `1.20.2`.
- [ ] Test microphone consent, recognition, speech playback, permissions and text fallback in current desktop Chrome/Edge.
- [ ] Test browser voice support and native keyboard behaviour on physical Android and iOS devices.
- [ ] Run the full CALLORIA regression suite and production build after applying the overlay.
- [ ] Generate and deploy the actual Unity WebGL player.
- [ ] Verify load performance, accessibility, memory use, mobile thermal/battery behaviour and Vercel response headers.


## QA calibration workstation

- [x] Adds a five-checkpoint QA calibration exercise to existing station 7.
- [x] Uses a fictional fixed transcript; no actual call or customer data is accessed.
- [x] Tests empathy, identity/data protection, evidence, promise accuracy and case ownership.
- [x] Marks OTP solicitation and unsupported refund guarantees as critical failures.
- [x] Uses transparent calibration scoring with 15-point penalties for missed critical controls.
- [x] Routes bounded practice results to the existing supplementary OJT practice-history display.
- [x] Does not create or alter production QA, CRM, live contact, required OJT, trainer sign-off or certification records.


## Supervisor command practice

- [x] Adds a five-decision supervisor escalation and coaching exercise at existing station 6.
- [x] Covers time-sensitive payment/access triage, OTP protection, warm handoff, authorised decisions and constructive employee coaching.
- [x] Requires both critical controls and applies a fail-closed score cap below 75 when either critical decision is missed.
- [x] Routes its bounded score through the existing session-only bridge and supplementary OJT practice history.
- [x] Returns to the Supervisor Command workspace.
- [x] Does not create live escalations, CRM cases, employee coaching records, production QA, required OJT or certification.


## Workforce planning and shift control

- [x] Adds a five-decision workforce planning exercise at existing station 8.
- [x] Covers interval/channel demand, available skill capacity, fair schedule adherence, safe intraday recovery and evidence-led career development.
- [x] Treats accurate adherence handling and employee-protective queue recovery as critical controls.
- [x] Caps a result below the pass threshold if either critical employee-protection decision is missed.
- [x] Routes bounded results through the session-only bridge and supplementary OJT practice history.
- [x] Does not read or modify live rosters, schedules, breaks, attendance, performance, career, payroll or certification records.
