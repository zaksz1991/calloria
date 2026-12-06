# CALLORIA v8.19.2 — Installation

**Release:** Accessible Button Movement  
**Package:** `CALLORIA-v8.19.2-Accessible-Button-Movement.zip`

## Files added

- `calloria-gameplay-dpad-v8192.css`
- `js/calloria-gameplay-dpad-core-v8192.mjs`
- `js/calloria-gameplay-dpad-v8192.js`
- `tests/calloria-gameplay-dpad-v8192.test.mjs`
- `CHANGELOG-ENTRY-v8.19.2.md`
- `CHANGELOG-v8.19.2.md`
- `README.md`
- `INSTALL-GITHUB-v8.19.2.md`
- `SOURCE-REVIEW.md`
- `VERIFICATION-v8.19.2.md`
- Test and static verification result files

## Files replaced

- `index.html` — adds the v8.19.2 stylesheet and touch-control runtime after the existing gameplay layout recovery runtime; advances the visible release label.
- Earlier overlay tests that assert the visible release marker — advances their expected release marker to v8.19.2.

No original gameplay engine, joystick handler, RUN/USE handler, backend, CRM, recruitment or persistence file is replaced.

## Install using File Explorer

1. Keep a backup of the current project folder.
2. Extract the ZIP.
3. Copy the extracted package contents into the existing CALLORIA project root and merge folders. Allow matching files to be replaced.
4. Preserve `.git`, `public/assets/`, all GLB models, the original `js/main.js` and `js/production-world.js`, environment files, Vercel/Supabase settings, APIs and every unlisted source file.
5. Confirm the new root stylesheet and both new `js/` modules are present.
6. Review the changed-file list before committing. No database migration or new environment variable is required.
7. Commit with `CALLORIA v8.19.2 — accessible button movement` and push through the existing project workflow after reviewing the changes.

## Gameplay acceptance checks

1. Open CALLORIA on a touch-capable phone and enter the immersive workplace.
2. Confirm the existing joystick and RUN/USE controls still appear.
3. Select **BUTTON MOVE**. Confirm the joystick is replaced by four labelled direction buttons.
4. Press and hold Forward. Confirm the player moves forward; release and confirm movement stops.
5. Hold Forward and Right together. Confirm diagonal movement; release either direction and confirm the remaining direction stays active until it is released.
6. Select **JOYSTICK** and confirm the existing drag joystick returns.
7. Repeat using keyboard activation or a screen reader. Click-only assistive activation should produce a short movement pulse.
8. While holding a direction, test pointer cancellation, app/tab backgrounding and exiting the game. Confirm movement stops and no direction remains stuck.
9. Open a workstation text field and display the software keyboard. Confirm direction inputs are released and the new controls cannot move the player while the keyboard is active.
10. Repeat in portrait and landscape. Confirm the touch dock still leaves the workstation panel usable.

## Verification boundary

The included regression and static checks passed in the package workspace. The full Vite production build, browser WebGL playtest, actual Android/iOS hardware, VoiceOver/TalkBack validation and production deployment were not run here. Do not treat those as passed until verified in the target environment.
