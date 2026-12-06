# CALLORIA Unity 6 workforce planning practice — v8.20.31

This incremental overlay extends the v8.20.30 Unity 6.3 LTS workplace simulation with an interactive workforce-planning exercise at the existing **station 8 — Workforce & career**.

## New practice scenario

The exercise uses a fictional Tuesday 10:15 demand snapshot. The learner makes five decisions:

1. **Forecast and service risk:** compare interval/channel demand with available capacity, shrinkage, backlog and service commitments.
2. **Skill-based capacity allocation:** use only trained and authorised capacity and protect coverage across channels.
3. **Fair schedule adherence:** check facts and approved exceptions, protect breaks and preserve accurate attendance records.
4. **Intraday queue recovery:** use an authorised, skill-safe replan without forced skipped breaks or unapproved overtime.
5. **Performance and career development:** use balanced evidence and employee input to agree measurable coaching or training actions.

Two employee-protection decisions are critical: fair adherence handling and safe intraday recovery. Each decision contributes 20 points. If either critical decision is missed, the displayed score is capped at 74 so the browser bridge and supplementary practice-history contract cannot incorrectly mark it as passed.

## Integration

- Reuses existing station 8; no new workplace geometry or Vite plugin registration is required.
- `CalloriaPlayerController` launches the new component and freezes movement while the overlay is active.
- `CalloriaUnityBridge` and the browser host explicitly allow-list the new scenario ID.
- The main-source integration plugin routes station 8 to the training scenario and returns the player to Workforce & career after completion.
- The supplementary OJT history registers `WORKFORCE · SHIFT PLANNING` and records a training-only attempt.
- Unity product metadata is advanced to `8.20.31`; the Editor remains pinned to `6000.3.30f1`.

## Data and authority boundary

This is a fictional, scripted learning exercise. It does not read or modify live workforce forecasts, staff rosters, employee schedules, attendance, breaks, adherence, performance, career records, payroll, salary, incentives or certifications. The result is supplementary practice feedback only. It does not complete required OJT, authorise schedule changes, determine performance ratings or make promotion/pay decisions.

## Apply this overlay

This is **not a complete repository replacement**. It is based on the v8.20.30 Unity integration overlay.

1. Back up the current CALLORIA project.
2. Copy the matching contents of `build/`, `js/`, `tests/`, `unity/CALLORIA/` and the documentation files into the same repository paths. These are complete replacement versions of the matching changed files plus the new Unity practice component and test file. Do not delete unrelated files or assets.
3. Keep the existing Vite registrations for `calloriaUnity6IntegrationPlugin()` and `calloriaUnity6OjtEvidencePlugin()` exactly once. No new Vite registration is required.
4. Open `unity/CALLORIA/` with Unity Editor `6000.3.30f1`, install Web Build Support and resolve packages. Review the Unity Console for C# compiler errors.
5. Use **CALLORIA → Build → Build Web Player for Vercel**. Confirm `public/unity/calloria/calloria-unity-config.json` reports product version `8.20.31` and that the loader, data, framework and WASM files exist.
6. Commit the overlay and generated Unity player output. Until a valid Unity player is built and deployed, the live application continues using the existing Three.js fallback.
7. Run the complete repository regression gate, Vite production build, deployment smoke tests and desktop/physical-mobile browser tests.

See `APPLY-ORDER.txt`, `INTEGRATION-SCOPE.txt`, `UNITY-WORKFORCE-PLANNING-ACCEPTANCE.md` and `VALIDATION-RESULTS.txt`.
