# CALLORIA Unity 6 simulation acceptance — v8.20.24

| Test | Expected result |
|---|---|
| Applicant opens the floor | Orientation leads to Reception and recruitment, then Training & OJT preview. |
| Applicant visits employee-only station 3 | Recruitment access gate runs before any practice scenario can start. |
| Hired employee visits station 3 | Unity opens the Inbound Customer Care delayed-delivery practice scenario. |
| Movement while practice is open | Player movement and workstation scanning are locked; practice inputs remain available. |
| Turn 1 | Player chooses an identity-verification response before order details are disclosed. |
| Turn 2 | Player responds to the customer's stated frustration with empathy and ownership. |
| Turn 3 | Player chooses to investigate using verified order/CRM records rather than speculation. |
| Turn 4 | Player explains verified status, avoids unsupported promises and agrees a realistic next update. |
| Answer feedback | Each choice displays competency-specific coaching feedback and contributes 0–25 points. |
| Result | A 0–100 score is displayed; 75 is the practice threshold, not a certification threshold. |
| Repeat | Player can restart the scenario without retaining a prior result. |
| Complete | Browser receives only the allow-listed scenario ID, bounded score and derived threshold flag. |
| Existing workflow | After completion, CALLORIA opens the existing Inbound Customer Care HTML workflow panel. |
| Business records | No live call, CRM case, saved QA record, OJT evidence, trainer sign-off, certification, XP, salary or employment state is created. |
| Applicant route | Existing recruitment access restrictions remain in force. |
| Employee orientation | Existing employee route still covers Customer Care, QA and Knowledge Guide. |
| Fallback | Missing/invalid Unity manifest continues to use the existing Three.js workplace unless Unity is explicitly required. |

## Required Unity Editor checks

- Open the project in Editor `6000.3.30f1` with Input System `1.20.2` resolved.
- Confirm no C# compile errors or missing scripts.
- Build the Web player using `CALLORIA → Build → Build Web Player for Vercel`.
- Verify the generated `.loader.js`, `.data`, `.framework.js`, `.wasm` files and manifest.
- Run desktop keyboard/mouse and Android/iOS touch acceptance.
- Confirm station 3 starts the practice loop only for hired employees.
- Confirm station 3 completion opens the existing inbound workflow and closing the practice returns movement control.
- Confirm that refresh/re-entry does not create duplicate Unity instances or worlds.

## Not verified by package generation

Unity C# compilation, WebGL player build, Vercel deployment, live desktop browser gameplay, physical mobile gameplay, and the full CALLORIA 373-file serial regression suite remain unverified. Node contract tests do not prove Unity runtime correctness.
