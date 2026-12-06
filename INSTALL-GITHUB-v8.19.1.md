# CALLORIA v8.19.1 — GUI Installation

**Release:** Gameplay Keyboard-Aware Workstations  
**Package:** `CALLORIA-v8.19.1-Gameplay-Keyboard-Aware-Workstations.zip`

## Files added

- `calloria-gameplay-keyboard-v8191.css`
- `js/calloria-gameplay-keyboard-core-v8191.mjs`
- `tests/calloria-gameplay-keyboard-v8191.test.mjs`
- `CHANGELOG-v8.19.1.md`
- `README.md`
- `INSTALL-GITHUB-v8.19.1.md`
- `SOURCE-REVIEW.md`
- `VERIFICATION-v8.19.1.md`
- Test and static verification result files

## Files replaced

- `index.html` — adds the v8.19.1 stylesheet and advances the visible release label.
- `js/calloria-gameplay-layout-recovery-v8190.js` — adds touch-only software-keyboard detection, dock suppression and focused-field scrolling.
- Prior overlay test files — release-marker assertions advanced to v8.19.1.

## Install through File Explorer and GitHub Desktop

1. Back up the current CALLORIA project folder.
2. Extract the ZIP.
3. Copy the package contents into the existing CALLORIA project root and merge folders, replacing only matching included files.
4. Preserve `.git`, `public/assets/`, every GLB model, environment file, Vercel/Supabase configuration, API/server modules and all unlisted files.
5. Confirm the new stylesheet is in the project root and `calloria-gameplay-keyboard-core-v8191.mjs` is inside `js/`.
6. Review the changed-file list before committing.
7. Commit with `CALLORIA v8.19.1 — gameplay keyboard-aware workstations` and push to the existing production branch only after reviewing the changes.

## Behavioural acceptance checks

1. Open CALLORIA on a touch phone and enter the immersive workplace.
2. Confirm the joystick and RUN/USE dock appears during normal movement.
3. Open a workstation that contains a text input or textarea.
4. Focus the field and display the phone keyboard.
5. Confirm the touch dock and station hint disappear while the keyboard is open.
6. Confirm the station panel remains visible and scrollable, and the focused field is brought into view.
7. Move between two form fields; confirm the dock does not flash back between focus changes.
8. Dismiss the keyboard; confirm the touch dock and regular panel spacing return.
9. Repeat in portrait and landscape, and in a desktop browser to confirm desktop controls remain unchanged.
10. Confirm form typing, save/submit actions, joystick movement, RUN and USE continue to use their original application handlers.

## No backend changes

- No Supabase migration or Edge Function change.
- No API or provider integration.
- No new environment variable or secret.
- No dependency or Vercel build-setting change.
- No change to game movement, assessment scoring, CRM or operational business logic.

## Verification boundary

The included automated tests and static checks are source-level validation. They are not a full application Vite production build, browser WebGL test, Android/iOS device test or confirmation of successful deployment. Treat the release as production-verified only after the full build and in-game device acceptance checks pass.
