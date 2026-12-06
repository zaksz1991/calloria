# CALLORIA Unity 6 guided floor-orientation acceptance — v8.20.25

| Test | Expected result |
|---|---|
| Applicant opens the floor | Objective 1 of 2 directs them to Reception & recruitment. |
| Applicant interacts with station 1 | Objective advances to Training & OJT. |
| Applicant interacts with station 2 | Orientation completes. Message states this is not OJT sign-off or certification. |
| Applicant tries station 3 or above | Existing employment access gate opens recruitment access; no employee orientation progress is recorded. |
| Hired employee opens the floor | Objective 1 of 3 directs them to Inbound customer care. |
| Employee visits station 3 | Objective advances to Quality assurance. |
| Employee visits station 7 | Objective advances to Knowledge & service guide. |
| Employee visits station 9 | Orientation completes. Existing CALLORIA station-operation panel remains available. |
| Player visits a station out of sequence | Objective does not advance. |
| Player moves around the floor | Direction and approximate distance update; near-target prompt changes to E / USE. |
| Browser receives events | Only allow-listed orientation events with bounded fields are dispatched. |
| Training evidence | No OJT record, trainer approval, certification, salary, XP or persisted progress is created. |
| Existing operations | Selecting a station still opens the existing JavaScript CALLORIA workflow; Unity does not replace its business logic. |

## Required editor and device checks

- Open `unity/CALLORIA` in Unity `6000.3.30f1` with Input System `1.20.2` resolved.
- Confirm no C# compile errors.
- Rebuild the Web player using `CALLORIA → Build → Build Web Player for Vercel`.
- Test desktop keyboard/mouse and Android/iOS touch input.
- Confirm Unity can exit and re-enter without duplicate worlds or duplicate mission objects.
- Confirm fallback to Three.js still works when the Unity player manifest is absent and release enforcement is off.

## Not yet verified by the packaging environment

Unity C# compilation, Unity Web player build, desktop browser play, physical-device touch behavior and the complete repository regression suite have not been run here.
