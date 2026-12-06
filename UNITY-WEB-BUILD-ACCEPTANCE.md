# CALLORIA Unity 6.3 LTS browser build acceptance — v8.20.31

## Build identity

- Editor: Unity 6.3 LTS `6000.3.30f1`.
- Input package: `com.unity.inputsystem` `1.20.2`.
- Target: Web / browser (`BuildTarget.WebGL`).
- Output: `public/unity/calloria/CALLORIA/`.
- Product version: `8.20.31`.
- Compression: disabled for the configured static-hosting path; do not change without verifying response MIME/encoding headers.

## Required browser modules

The transformed simulator page must load these modules in order before `/js/main.js`:

1. `/js/calloria-unity6-voice-runtime-v82028.js` (browser speech adapter).
2. `/js/calloria-unity6-host.js` (Unity loader and host bridge).
3. `/js/main.js` (existing CALLORIA application).

When upgrading an already-installed v8.20.27 Unity host, the Vite transform inserts the voice runtime ahead of the existing host script and remains idempotent.

## Unity Editor acceptance

| Area | Required result |
|---|---|
| Project import | Opens in the pinned Editor and resolves Input System package. |
| Input configuration | Input System Package (New) or Both is active. |
| C# compile | No red compiler errors, including WebGL `.jslib` entry points. |
| Bootstrap | Creates exactly one CALLORIA world, bridge and player. |
| Web build | Generates loader JS, data, framework JS, WASM and manifest. |
| Player metadata | Generated manifest reports product version `8.20.31` and Unity `6000.3.x`. |

## Runtime acceptance

| Test | Required result |
|---|---|
| Play start | Unity loads only after explicit Play selection. |
| Desktop movement | WASD/arrows move; right mouse drag looks; Shift runs; E interacts. |
| Mobile movement | Left touch moves; right touch looks; Run and Use controls remain usable. |
| Inbound (station 3) | Choice-based delayed-delivery practice completes and routes to existing inbound workflow. |
| Outbound (station 4) | Choice-based service-follow-up practice completes and routes to existing outbound workspace. |
| Digital support (station 5) | Course/account access practice completes and routes to Digital Support. |
| Voice roleplay (station 12) | Synthetic customer speaks; employee can use speech recognition where supported or type a response. |
| Voice consent | No recognition begins before the explicit Start Listening action. |
| Voice permissions | Denial/unsupported state leaves text entry available. |
| Voice disposal | Exiting the world stops recognition and cancels speech synthesis. |
| Voice transcript | Text is visible for correction and is not persisted after the practice session. |
| QA calibration (station 7) | The employee classifies five behaviours in a fixed fictional call; both critical control failures must be identified. The result is supplementary calibration practice only. |
| Workforce & career (station 8) | Five decisions test interval forecasting, skill-based capacity, fair adherence, intraday queue recovery and evidence-led development. Both employee-protection controls must be correct; result is supplementary practice only. |
| Supervisor command (station 6) | The trainee makes five decisions on triage, privacy/security, handoff ownership, supervisor authority and employee coaching. Both critical controls must be correct; result is supplementary practice only. |
| Other stations | Existing station panels and JavaScript operations remain accessible. |
| Workforce authority | No live roster, attendance, break, schedule, adherence, performance, promotion, salary or payroll record is read or changed. |
| Business authority | Simulator outputs do not create live contact, CRM, QA, required OJT, salary or certification records. |

## Release blockers

- Unity Editor C# compilation and actual WebGL player build have not been run in this environment.
- Actual microphone/speaker behaviour has not been tested on physical browsers or devices.
- Speech recognition availability varies by browser and device; text entry is the fallback. Browser/provider speech processing may require network service.
- The scoring heuristic is a local phrase checklist, not natural-language understanding, AI QA or human trainer judgement.
- Full CALLORIA regression suite, Vite production build, deployed browser QA and Vercel deployment remain unverified.
- The office/staff geometry remains procedural greybox content, not final production art.

Do not describe the Unity player as compiled, deployed or commercially certified until the required acceptance checks pass.
