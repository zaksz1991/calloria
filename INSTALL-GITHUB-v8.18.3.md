# CALLORIA v8.18.3 — Installation

## Package type

Cumulative enhancement overlay. Merge into the existing CALLORIA project; do not replace the entire application with this package.

## Files added

- `js/calloria-assessment-focus-core-v8183.mjs`
- `js/calloria-assessment-focus-v8183.js`
- `tests/calloria-assessment-focus-v8183.test.mjs`
- `CHANGELOG-v8.18.3.md`
- `README.md`, `SOURCE-REVIEW.md`, `VERIFICATION-v8.18.3.md`, `TEST-RESULTS-v8.18.3.txt` and this guide

## Files updated

- `index.html` — release label and focus runtime script registration.
- `js/calloria-assessment-interaction-v8182.js` — avoids duplicate live announcements when keyboard focus moves to the new question heading.

## Preserve

Keep all other source files, `styles.css`, other page styles, package files, Vite configuration, `public/assets/`, all GLB/3D models, environment files, Supabase configuration and Vercel settings. No database migration or environment variable is needed.

## GUI merge

1. Back up the existing project folder.
2. Extract this package.
3. Copy the package contents into the existing project root, preserving all unlisted files and folders.
4. Allow the two listed existing files to be updated and add the new module, test and documentation files.
5. Review the changed-file list. It should contain the two runtime/HTML updates plus the new v8.18.3 runtime, helper, test and documentation files.
6. Commit and push only after reviewing the changes.

## Acceptance checks

1. Open a recruitment assessment using a keyboard.
2. Focus an answer, select it, then activate Next with Enter or Space.
3. Confirm focus moves to the next question heading only after the question changes.
4. Trigger a required-answer validation error. Confirm focus remains on the current control and the existing validation announcement remains available.
5. Repeat by mouse/touch. Confirm the existing pointer/touch flow is unchanged.
6. Exit assessment mode and confirm pending focus state is cleared.
7. Check 320px phone, tablet and desktop widths.

A full application build and live-device/assistive-technology checks are still required before calling the deployed release verified.
