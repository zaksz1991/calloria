# CALLORIA Unity 6 QA calibration acceptance — v8.20.30

## Scenario acceptance

- [x] Uses the existing Quality Assurance workstation, station 7.
- [x] Applies the existing hired-employee access gate before launching the exercise.
- [x] Presents a fixed fictional contact transcript.
- [x] Checks five criteria: empathy, identity/data protection, evidence-based investigation, promise accuracy and case ownership.
- [x] Identifies OTP solicitation and unsupported refund guarantee as critical failures.
- [x] Provides per-criterion explanations and a repeatable review.
- [x] Calculates calibration accuracy transparently from five judgements.
- [x] Applies a 15-point penalty per missed critical control and requires both critical findings to be identified.
- [x] Emits only the allow-listed scenario ID and bounded score.
- [x] Returns to the existing Quality Assurance workspace after completion.
- [x] Saves only supplementary Unity training history through the existing OJT bridge.

## Authority and safety boundaries

- [x] Does not access or record real calls, customers or agent data.
- [x] Does not create production QA scorecards, CRM cases or live contacts.
- [x] Does not update employee QA, performance or compensation measures.
- [x] Does not complete required OJT modules or unlock trainer approval/certification.

## Required verification before release

- [ ] Compile the full Unity project in Editor `6000.3.30f1` with Web Build Support and Input System `1.20.2`.
- [ ] Test station 7 on desktop browsers, including mouse/keyboard and panel layout.
- [ ] Test station 7 on physical Android and iOS devices, including touch-target sizing and scroll/readability.
- [ ] Verify all five judgement paths, both critical penalties, threshold outcomes, repeat and exit behaviours.
- [ ] Run the full CALLORIA regression suite and production build after applying the overlay.
- [ ] Generate and deploy the actual Unity WebGL player.

The source-level checks do not establish Unity compilation, production QA functionality or commercial release readiness.
