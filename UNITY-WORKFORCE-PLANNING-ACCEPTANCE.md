# Unity workforce planning practice — acceptance criteria

## Entry

- An employed player can approach existing station 8, labelled Workforce & career, and start the exercise.
- An applicant cannot enter employee-only stations; recruitment remains controlled by CALLORIA's employment state.
- Player movement is suspended while the practice overlay is active and restored when it closes.
- Escape and the close button return the player to the 3D floor.

## Exercise

- The briefing presents a fictional 10:15 demand snapshot and explicit capacity constraints.
- Five decisions cover forecasting, skill-based allocation, fair adherence, intraday queue recovery and development.
- Feedback explains each correct answer and the operational risk of unsafe choices.
- The two critical controls concern accurate/fair adherence handling and safe recovery without forcing skipped breaks or unapproved overtime.
- The learner receives a 0–100 score. The exercise passes at 75 or above only when both critical controls are correct. Missing either critical control caps the score at 74.
- The result can be repeated or closed without losing CALLORIA's existing operations state.

## Bridge and history

- C# emits only the allow-listed `workforce-planning-shift-control-v1` practice identifier.
- Browser host rejects unknown identifiers, invalid score ranges and inconsistent pass flags.
- An accepted result has authority `session-only-practice-feedback`.
- During active employee onboarding, the existing supplementary practice-history mechanism can record the result as `WORKFORCE · SHIFT PLANNING`.
- The result does not change required OJT progress or any live workforce, employment or payroll data.

## Responsive and input criteria

- The overlay uses a compact layout below 760 CSS-equivalent Unity pixels and a wider desktop layout above that breakpoint.
- Buttons remain visible and operable with mouse, touch and keyboard-supported Unity GUI interaction.
- Physical desktop and mobile validation remains required; static source tests are not proof of device usability.

## Not a commercial sign-off

A passing practice result is not an employee attendance/adherence judgement, staffing authorisation, performance appraisal, promotion decision, salary decision, mandatory OJT completion, trainer sign-off or certification.
