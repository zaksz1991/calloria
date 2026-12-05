# CALLORIA v8.18.0 — Installation

**Release:** Assessment Layout Isolation  
**Type:** targeted cumulative overlay for the v8.17.9-integrated application

## Files to replace or add

Replace:
- `calloria-assessment-mobile-v8177.css`
- `index.html` (the only application-shell change is the visible release label; all existing scripts and stylesheet links are retained)

Add:
- `tests/calloria-assessment-layout-isolation-v8180.test.mjs`
- `CHANGELOG-v8.18.0.md`
- `VERIFICATION-v8.18.0.md`
- `TEST-RESULTS-v8.18.0.txt`

The included `index.html` keeps the existing stylesheet and runtime links and updates only the visible shell release label to v8.18.0.

## GUI installation

1. Back up the current CALLORIA working folder.
2. Extract this package.
3. Copy the listed replacement/addition files into the same paths in the existing project.
4. Replace the existing `calloria-assessment-mobile-v8177.css`; do not create a second copy under a different name.
5. Replace the root `index.html` with the included version. It retains the existing page structure, feature scripts and stylesheet references; the visible release label changes to v8.18.0.
6. Keep the existing `js/calloria-assessment-mobile-v8177.js`, its core module, navigation/accessibility modules, all GLB assets, `.git`, environment files and existing application folders.
7. Review the changed-file list. It should contain two application-file replacements (`index.html` and the assessment stylesheet) plus the new test and release documentation.
8. Run the existing repository checks and production build before pushing the change.

## Acceptance checks

### Desktop
- Open the recruitment aptitude assessment at desktop width.
- Confirm answer choices retain the layout defined by the application's original desktop styles.
- Confirm the previous mobile patch no longer forces every answer group into one column.
- Confirm action buttons are not converted into the mobile sticky action rail.

### Mobile
- At 760px or narrower, confirm answer options stack into one readable column.
- Confirm choice labels have a minimum 52px height and clear selected state.
- Confirm Back / Next / Submit controls remain visible in the sticky bottom action rail.
- Confirm safe-area padding remains on devices with a home indicator.
- At 380px or narrower, confirm action controls wrap to full width.
- In short landscape (height 520px or less), confirm the sticky action rail becomes static so it does not consume the viewport.

## Configuration and data

No Supabase migration, Edge Function, API, environment variable, provider, secret or dependency change is required.

## Verification boundary

The package's focused Node regression tests validate the CSS source contract. They do not prove real browser rendering, physical-device behaviour, the full repository test suite, the Vite production build or the Vercel deployment. Do not mark the release deployed until the normal production build succeeds.
