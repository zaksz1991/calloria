# Installation — CALLORIA v8.17.8 Accessibility and Keyboard UX

**Release:** v8.17.8  
**Change type:** one HTML shell replacement plus additive files  
**Database/configuration:** no changes

## Preserve the existing application

1. Back up the current project folder.
2. Preserve `.git`, `public/assets/`, all GLB models, environment files, Supabase settings and Vercel settings.
3. Do not remove any project file that is not explicitly listed below.

## Apply the package

Copy the package contents into the existing project root and replace the included `index.html`. Add the new files at the paths shown below:

- `calloria-accessibility-v8178.css`
- `js/calloria-accessibility-v8178.js`
- `js/calloria-accessibility-core-v8178.mjs`
- `tests/calloria-accessibility-v8178.test.mjs`
- `CHANGELOG-ENTRY-v8.17.8.md` and release documentation

The package also carries forward the v8.17.6 mobile-navigation and v8.17.7 mobile-assessment files. Keep them in the project. Do not replace `js/main.js`, `styles.css`, the package manifest, Vite configuration, game modules, CRM modules or assets.

## Expected application files

The release modifies `index.html` to load the accessibility layer after the existing main, mobile-navigation and mobile-assessment modules. It adds the accessibility stylesheet, runtime, helper module and focused test. The carried-forward v8.17.6/v8.17.7 enhancement files remain present.

## Run existing project checks

Use the repository's existing Node 22.x environment and run its normal checks: `npm run check`, `npm test` and `npm run build`. Do not bypass preflight, GLB asset or production-output checks.

## Acceptance checks

1. With a keyboard, press Tab on page load. Confirm the skip link becomes visible.
2. Activate it on the normal workspace and confirm focus moves to the visible workspace content.
3. Repeat on the launch screen; confirm it targets the launch content rather than a hidden view.
4. Navigate between Home, Inbound, Digital, Cases and Career. Confirm assistive technology announces the new view and focus is not forcibly moved.
5. Open and close the mobile More navigation. Confirm its existing Escape and focus-trap behaviour is unchanged.
6. Enable reduced motion in the operating system and confirm the new layer suppresses non-essential transitions/scroll animation.
7. Test increased contrast and Windows forced-colour mode.
8. Repeat the v8.17.7 assessment checks on phone and desktop.
9. Confirm normal 3D gameplay is not interrupted by workspace announcements.

## Verification boundary

The focused v8.17.8 helper/source tests and syntax checks are recorded in `TEST-RESULTS-v8.17.8.txt`. A complete application test run, Vite production build, live browser/screen-reader testing, physical-device testing and production deployment have not been run by this package preparation. Do not treat this package as deployed or accessibility-certified until those checks have passed.
