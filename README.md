# CALLORIA Unity 6 voice roleplay overlay — v8.20.28

This package extends the earlier CALLORIA Unity 6 workplace simulation and its v8.20.27 supplementary-practice-history bridge. It adds an in-world voice practice booth and connects the new scenario to the existing Unity browser host and supplementary history display.

## New capability

A hired employee can enter workstation 12, the **Voice Roleplay Booth**, and complete a four-turn simulated inbound conversation about training-account access and a course-payment discrepancy.

The employee can:

- Hear the synthetic customer through browser speech synthesis when available.
- Start microphone input only by pressing **Start Listening**.
- Review and edit the recognised transcript before submission.
- Use a text field or the native mobile keyboard when speech recognition is unavailable or permission is denied.
- Receive per-turn coaching and a local 0–100 phrase-checklist score.
- Repeat the exercise or return to the 3D workplace.

The browser speech adapter is loaded before the Unity host module. This ordering is necessary because the WebGL `.jslib` bridge calls the browser voice runtime exposed by the host.

## Privacy and scoring boundary

CALLORIA does not implement audio recording or audio/transcript persistence in this exercise. The browser's speech-recognition implementation may process microphone audio through the browser-selected speech provider; the consent screen discloses this before microphone use. Recognition is not requested until the employee explicitly starts it. The transcript exists only in the active practice session and is cleared on exit.

The score is a transparent, local phrase checklist. It is not semantic AI assessment, live-call QA or a human trainer's judgement. Only the bounded scenario ID and score are forwarded as supplementary Unity practice history. This exercise does not create a live contact, CRM case, production QA record, required OJT completion, trainer sign-off, certification, salary or incentive record.

## Package contents

- `build/` — Unity integration and supplementary OJT Vite plugins.
- `js/` — browser host, practice-history adapter, voice runtime and host styles.
- `unity/CALLORIA/` — Unity 6 project source, WebGL `.jslib` bridge, Input System scripts, Editor build menu and package manifest.
- `tests/` — seven targeted test files for the accumulated Unity integration, practice scenarios, OJT history and voice roleplay.
- `replacements/vite.config.js` — complete Vite config replacement based on the current CALLORIA source baseline, with the two Unity plugins registered once.
- `patches/` — smaller alternatives for the documented current-main and v8.20.26 Vite baselines.
- `UNITY-SIMULATION-ACCEPTANCE.md` and `UNITY-WEB-BUILD-ACCEPTANCE.md` — feature and release acceptance requirements.

## Apply the overlay

This is an **incremental overlay**, not a full CALLORIA repository export. Preserve the rest of the repository and keep the folder structure from this package.

1. Back up the existing CALLORIA source before replacing files.
2. Copy the contents of this package's `build/`, `js/`, `tests/` and `unity/CALLORIA/` folders into the matching repository folders. Replace files with matching paths; do not delete unrelated project files or customer assets. Unity can regenerate missing `.meta` files on import.
3. Install the Vite registration that matches the starting point:
   - **Current main without the Unity plugin:** apply `patches/vite.config.from-current-main.patch`, or use `replacements/vite.config.js` only when the repository's current `vite.config.js` matches the baseline this package was prepared against.
   - **Existing v8.20.26 Unity integration without the v8.20.27 OJT bridge:** apply `patches/vite.config.from-v82026.patch`.
   - **Existing v8.20.27 installation:** keep the two existing Unity plugin registrations exactly once; replace the updated plugin and browser files from this overlay. Do not add duplicate registrations.
4. Open `unity/CALLORIA/` with Unity Editor `6000.3.30f1`. Install the Web Build Support module and allow the Package Manager to resolve Input System `1.20.2`.
5. Resolve all Unity Console errors, then use **CALLORIA → Build → Build Web Player for Vercel**. The build writes its compiled Web player and manifest into the repository's `public/unity/calloria/` directory.
6. Commit the generated player files together with the source overlay. Without those generated files, the web app deliberately keeps the existing Three.js simulation as its fallback.
7. Run the full CALLORIA regression gate and production build. Then test the deployed Unity player and microphone/speaker behaviour on supported desktop and mobile browsers.

## Validation status

The package's targeted Node tests, JavaScript syntax checks, Unity package-manifest JSON check and documented Vite patch dry-runs passed in the preparation environment. Unity C# compilation, Unity Web player generation, physical-device voice testing, the full CALLORIA regression suite and production deployment were not run. See `VALIDATION-RESULTS.txt` for the exact boundary.

Do not describe the Unity player as compiled, deployed or commercially release-ready until the outstanding acceptance checks pass.
