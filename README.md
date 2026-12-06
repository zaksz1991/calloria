# CALLORIA Unity 6 supervisor escalation and coaching — v8.20.30

This incremental overlay extends the v8.20.29 Unity 6.3 LTS workplace simulation with a training-only supervisor decision exercise at the existing **station 6 — Supervisor command**.

## New practice scenario

The employee/supervisor trainee reviews a fictional delayed-payment and course-access incident and makes five decisions:

1. **Triage and customer impact:** prioritise against customer impact and the relevant response SLA without inventing a settlement result.
2. **Privacy and security:** reject the use, storage or repetition of an OTP and follow the approved security process.
3. **Ownership and warm handoff:** provide Payment Operations with the minimum necessary context and retain ownership until handoff acceptance.
4. **Supervisor authority:** do not bypass payment controls or guarantee an unverified refund/access outcome; arrange an authorised review and provide a realistic update commitment.
5. **Employee coaching:** use private, specific, evidence-based two-way feedback, guided practice and measurable follow-up.

The exercise scores five decisions at 20 points each. Both critical controls (OTP handling and unauthorised commitments) must be correct. If either critical control is missed, the score is capped at 74 so the Unity result remains consistent with the shared browser bridge and OJT practice-history contract (`passed` is derived from `score >= 75`). Four correct decisions including both critical controls meet the practice threshold.

## Integration

- The existing station 6 is reused; no new department or workstation geometry is added.
- `CalloriaPlayerController` launches the new component, locks movement while its overlay is active, and restores the floor when it closes.
- `CalloriaUnityBridge` and `calloria-unity6-host.js` allow-list the new scenario ID.
- The existing main-source integration plugin routes station 6 to the exercise and completion back to the Supervisor Command workspace.
- The existing supplementary OJT practice-history display records the scenario, score and timestamp under `SUPERVISOR · ESCALATION`.
- Unity product metadata is advanced to `8.20.30`; the Editor remains pinned to Unity `6000.3.30f1`.

## Integrity boundaries

This is a fictional, scripted training exercise. It does not access live customer calls or employee cases. Its result is session feedback and supplementary practice history only. It does not create or update a real escalation, CRM case, employee coaching record, QA scorecard, customer metric, required OJT completion, trainer sign-off, certification, salary or incentive record. It is not a replacement for a human supervisor's judgement or CALLORIA's existing operational controls.

## Apply this overlay

This is **not a complete repository replacement**. It is based on the existing v8.20.29 Unity overlay.

1. Back up the current CALLORIA project.
2. Copy matching files from `build/`, `js/`, `tests/` and `unity/CALLORIA/` into the same repository paths. This package contains complete replacement versions of the matching changed source files and the accumulated targeted test files. Do not delete unrelated files or assets.
3. Keep the existing Vite registrations for `calloriaUnity6IntegrationPlugin()` and `calloriaUnity6OjtEvidencePlugin()` exactly once. No new Vite plugin registration is required.
4. Open `unity/CALLORIA/` using Unity Editor `6000.3.30f1`, install Web Build Support and resolve packages. Fix any Unity Console compiler errors before building.
5. Use **CALLORIA → Build → Build Web Player for Vercel**. Confirm the generated manifest reports product version `8.20.30` and the loader, data, framework and WASM files exist under `public/unity/calloria/`.
6. Commit the overlay together with the generated Unity player files. Until a valid player is generated and deployed, the live site continues to use the existing Three.js fallback.
7. Run the complete repository Node regression gate, Vite production build, deployment smoke tests and desktop/physical-mobile browser tests.

See `APPLY-ORDER.txt`, `UNITY-SUPERVISOR-PRACTICE-ACCEPTANCE.md` and `VALIDATION-RESULTS.txt`.
