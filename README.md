# CALLORIA Unity 6 Digital Support Simulation — v8.20.26

This is an incremental Unity integration overlay built on the preceding v8.20.25 Unity 6 integration package. It adds a third interactive employee practice scenario at the existing **Digital Support** workstation (station 5).

## What is added

The player can approach station 5 and complete a five-turn simulated live-chat exercise about a course-access issue after payment. The exercise covers:

1. Professional digital opening and acknowledgement.
2. Identity protection, passwords and one-time verification codes.
3. Focused diagnosis using permitted references and minimum necessary information.
4. Knowledge-base use and truthful handling of a pending transaction.
5. Case summary, approved CRM handover and a clear next update.

Each response receives immediate coaching feedback. The five decisions contribute to a score out of 100. A score of 75 or more meets the practice threshold. The player can repeat the exercise or return to the workplace.

## Important authority boundary

This is a simulated learning exercise. It does not send email, live chat, social messages or customer notifications. It does not read or write real customer data. It does not create a CRM case, digital interaction, SLA event, QA record, OJT evidence, trainer sign-off, certification, XP or employment record. The completion event is allow-listed, bounded to 0–100 and explicitly labelled `session-only-practice-feedback`.

The operational Digital Support panel remains the existing CALLORIA JavaScript application. The Unity practice does not replace the existing multichannel engine or the production CRM workflows.

## Included source

- `unity/CALLORIA/` — complete Unity project overlay for the v8.20.26 simulation, including the new C# practice component and updated player/bridge/editor scripts.
- `build/calloria-unity6-integration-v82026.mjs` — Vite integration transform and Unity Web manifest validation.
- `js/calloria-unity6-host.js` and CSS — browser host and message allow-list.
- `tests/` — prior Unity integration/orientation/inbound/outbound tests, updated for v8.20.26, plus digital-support tests.
- `patches/` — two mutually exclusive Vite patches, depending on whether the repository has the previous v8.20.25 Unity integration.
- `replacements/vite.config.js` — reference snapshot only; do not blindly replace a newer Vite config with it.

## Applying

Read `APPLY-ORDER.txt`. Choose exactly one Vite patch:

- Use `patches/vite.config.from-current-main.patch` if the repository Vite config has not yet registered the Unity integration.
- Use `patches/vite.config.from-v82025.patch` if the preceding v8.20.25 integration is already registered.

Do not apply both. Copy the included Unity project files into the matching `unity/CALLORIA/` Unity project. Replace the matching `build/` and `js/` files and add the new test file(s). Preserve unrelated application, Vite, Supabase, and Vercel files.

## Unity version

The project stays pinned to Unity `6000.3.30f1` and Input System `1.20.2`. The Editor menu generates the actual WebGL player in `public/unity/calloria/`. A compiled `.wasm` player is not included in this overlay.

## Validation boundary

The supplied validation report covers JavaScript syntax, package JSON, targeted Node tests and ZIP integrity only. Unity C# compilation, Unity WebGL build, browser gameplay, physical mobile QA, the complete CALLORIA test suite, Vite production build and Vercel deployment have not been executed in this environment.
