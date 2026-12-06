# Unity 6 Digital Support Practice Acceptance — v8.20.26

## Expected player flow

1. Applicant cannot start station 5. The existing recruitment/employment gate must run before practice.
2. A hired employee enters the 3D floor and approaches Digital Support (station 5).
3. Pressing E or tapping USE opens the simulated live-chat exercise.
4. Movement and sprint input remain disabled while the exercise is open.
5. The player selects one of three responses at each of five decision turns.
6. Each turn shows competency-specific feedback and updates an in-memory score.
7. On the fifth turn, one allow-listed completion message is emitted with scenario ID, score, maximum score and a derived pass flag.
8. The player can repeat the exercise or return to the floor.
9. The web host validates the payload and returns to the existing Digital Support station workspace.

## Safety / data acceptance

- No live chat, email, social or other communication is sent.
- No password, one-time code, full card number or payment security code is collected or stored.
- No customer identity or transaction data is queried.
- No CRM case, digital contact, SLA clock, QA review, OJT evidence, trainer approval, certification, salary, XP or employment state is created.
- The browser accepts only the exact scenario ID and integer scores from 0 to 100 with `passed === (score >= 75)`.
- An unknown scenario, malformed JSON, invalid maximum score or inconsistent pass flag is rejected.

## Device acceptance still required

Manual Unity Editor validation must check compact phone screens, landscape phones, tablets, keyboard/mouse, touch response buttons, safe-area clearance, WebGL memory and return-to-floor behaviour. Automated source tests do not replace Unity compilation or device testing.
