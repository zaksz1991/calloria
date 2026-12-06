# CALLORIA Unity 6.3 LTS integration — v8.20.25

Targeted overlay for the existing CALLORIA repository. This is not a full application repository replacement.

## New in v8.20.25: in-world outbound service-follow-up practice

The Unity 6 workplace now supports two employee-only practice exercises:

- Station 3 — Inbound Customer Care: delayed-delivery enquiry, four decisions.
- Station 4 — Outbound Campaigns: permission-based service-recovery callback, five decisions.

The new outbound practice teaches five competencies:

1. Identify the caller, explain the real callback purpose and ask whether the time is convenient.
2. Complete approved identity verification before disclosing account or service details.
3. Separate confirmed service facts from unknowns and avoid invented appointment promises.
4. Explain optional products, prices and terms transparently without implying that optional services are compulsory.
5. Respect refusal, stop promotional persuasion and route the contact preference through the approved process.

Each choice returns immediate coaching. Both exercises use a 0–100 session-only score and a 75-point practice threshold. Keyboard users select 1/2/3; touch users tap an answer. Players can repeat or return to the floor.

## Authority, privacy and safety boundaries

These are simulated learning exercises. No real customer is contacted. No telephony session, recording, CRM case, customer profile, campaign result, saved QA score, OJT evidence, trainer approval, certification, employment change, salary or XP is created. Results are bounded practice-feedback events only. Existing CALLORIA JavaScript systems remain authoritative for production workflows and business records.

## Files included

- `build/calloria-unity6-integration-v82025.mjs` — Vite transform and Unity player build audit.
- `js/calloria-unity6-host.js` and `js/calloria-unity6-host.css` — bounded browser bridge and responsive canvas shell.
- `replacements/vite.config.js` — full Vite replacement carried forward from the v8.20.24 integration; review against newer repo changes before replacing.
- `patches/vite.config.patch` — reference patch only; do not apply both it and the full replacement.
- `unity/CALLORIA/` — Unity 6.3 LTS project source, Input System, workplace, player and practice scripts.
- `tests/` — base integration, orientation, inbound practice and outbound practice contract tests.

## Apply

Copy the package files into the matching repository paths. Keep the `unity/CALLORIA/` directory structure intact. The `replacements/vite.config.js` file is complete for the repository snapshot it was derived from; compare it with the live repository config before replacing, to avoid losing newer plugin registrations or build entries.

## Build and test

1. Open `unity/CALLORIA` with Unity Editor `6000.3.30f1` and resolve Input System `1.20.2`.
2. Check the Unity Console for compile errors.
3. Use `CALLORIA → Build → Build Web Player for Vercel` to generate the actual WebGL files in `public/unity/calloria/`.
4. Include the generated `CALLORIA.loader.js`, `.data`, `.framework.js`, `.wasm` files and `calloria-unity-config.json` in the web deployment.
5. Run the package's targeted Node tests, then the complete CALLORIA serial regression suite and production build.
6. Test both scenarios with an employee context on desktop and a physical mobile browser. Verify applicants cannot launch stations 3 or 4.

## Verification boundary

Targeted JavaScript contract tests can be run in this packaging environment. Unity C# compilation, actual WebGL player generation, live browser execution, physical-device QA, full repository CI and Vercel deployment require the complete project and Unity Editor environment. No compiled player is included. Commercial release readiness is not claimed.
