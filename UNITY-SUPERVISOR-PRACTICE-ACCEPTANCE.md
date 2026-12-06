# Unity Supervisor Escalation & Coaching — acceptance criteria

## Functional
- An employed player can approach station 6 (Supervisor command) and launch the exercise.
- Non-employed access remains governed by the existing station employment gate.
- The scenario presents a fictional unsettled payment/course-access incident.
- Five decision stages appear in order: triage; privacy/security; handoff ownership; supervisor authority; employee coaching.
- Each stage presents three bounded choices and explanatory feedback.
- The exercise can be repeated or closed with Escape, the close control or Return to Floor.
- Closing or completing restores player movement and does not leave the input loop locked.
- Completion routes the player back to the existing Supervisor Command workspace.

## Scoring
- Each correct decision is worth 20 points.
- Both critical controls must be correct: OTP secrecy and no unauthorised payment/status override or promise.
- Missing either critical control caps the score at 74.
- Pass/fail is consistent with the shared bridge contract: passed iff score >= 75.
- Four correct decisions including both critical decisions meet the practice threshold.

## Mobile and accessibility checks
- Check portrait viewports at 360x640 and 390x844, and landscape tablet viewports.
- Confirm choice buttons remain visible, text wraps, the close button remains reachable, and no option is obscured by the panel edge.
- Confirm touch interaction works without keyboard or mouse.
- Confirm Escape closes on desktop and the close button works on all form factors.

## Data integrity
- Only the allow-listed scenario ID, bounded score, maximum score, and pass flag cross the bridge.
- Browser host rejects unknown IDs, out-of-range scores and inconsistent pass flags.
- The OJT overlay stores this as supplementary training practice only.
- Required OJT flags, supervised-contact counts, trainer sign-off, workstation allocation, certification, CRM, customer metrics, production QA and payroll remain unchanged.

## Build/release checks
- Unity Editor version: 6000.3.30f1.
- Confirm C# compilation and no new Console errors.
- Build actual WebGL player; verify loader, data, framework and WASM files and product version 8.20.30.
- Test in current desktop browsers and physical Android/iOS browsers.
- Run full CALLORIA regression gate, production build and deployment smoke tests.

## Current preparation status
The source-level Node integration suite passed 100 tests. Unity compilation, actual rendered IMGUI behaviour, WebGL output, physical device testing, the full repository regression gate and production deployment were not performed in this preparation environment.
