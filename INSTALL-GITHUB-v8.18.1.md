# CALLORIA v8.18.1 — Installation

**Release:** Mobile Keyboard and Assessment Viewport  
**Baseline:** v8.18.0-integrated source  
**Type:** targeted cumulative overlay

## Replace / add files

Replace:
- `index.html`
- `calloria-assessment-mobile-v8177.css`

Add:
- `js/calloria-assessment-viewport-v8181.js`
- `tests/calloria-assessment-viewport-v8181.test.mjs`
- `README.md`, `CHANGELOG-v8.18.1.md`, `SOURCE-REVIEW.md`, `VERIFICATION-v8.18.1.md`, `TEST-RESULTS-v8.18.1.txt`

## GUI installation

1. Back up the existing CALLORIA working folder.
2. Extract this package.
3. Merge the extracted contents into the existing CALLORIA project root, preserving `.git`, all environment files, `public/assets/`, GLB models, existing application folders and unlisted files.
4. Replace the existing root `index.html` and `calloria-assessment-mobile-v8177.css` with the included versions.
5. Add `js/calloria-assessment-viewport-v8181.js` under the existing `js` folder.
6. Add the regression test under `tests/`.
7. Confirm the HTML loads `/js/calloria-assessment-viewport-v8181.js` after `/js/calloria-assessment-mobile-v8177.js` and that the visible release label says v8.18.1.
8. Review the changed-file list. This is an overlay; do not delete or replace unrelated application files.
9. Run the project's normal checks and production build before pushing the change.

## Acceptance checks

### Mobile portrait
1. Open a recruitment aptitude assessment on a phone.
2. Scroll to the last answer choice and confirm the sticky action rail does not cover it.
3. Focus a text-entry field (where the assessment contains one) and open the on-screen keyboard.
4. Confirm the Back / Next / Submit rail moves above the keyboard when the browser exposes the reduced VisualViewport.
5. Resize the browser or rotate the phone; confirm the rail and question scroll clearance recalculate.
6. Close the keyboard and confirm the rail returns to the screen bottom.

### Desktop and tablet
1. Open the recruitment assessment above 760px width.
2. Confirm the coordinator clears its mobile measurements and does not reposition the desktop controls.
3. Confirm assessment scoring and answer progression remain unchanged.

### Regression
- Confirm no new browser console errors.
- Confirm the existing `calloria-mobile-assessment-ready` detector remains the activation gate.
- Confirm no new network requests or persistence writes are introduced.

## Configuration and data

No Supabase migration, Edge Function, API, environment variable, secret, provider configuration or npm dependency is required.

## Verification boundary

The included focused source tests and syntax checks do not prove real Android/iOS keyboard behaviour. Browser-level device testing, the full application test suite, Vite production build and live deployment must still be completed before calling this release production-verified.
