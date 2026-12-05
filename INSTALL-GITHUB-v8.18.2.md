# CALLORIA v8.18.2 — Installation

**Release:** Assessment Interaction Feedback  
**Type:** Cumulative mobile / accessibility enhancement overlay

## Before applying

1. Make a backup copy of the existing CALLORIA project folder in File Explorer.
2. Extract `CALLORIA-v8.18.2-Assessment-Interaction-Feedback.zip`.
3. Open the existing CALLORIA project folder — the folder containing its current `index.html` and `package.json`.

## Merge the upgrade

Copy the extracted package contents into the existing CALLORIA project folder and allow the included files to replace matching files.

Preserve all project files not included in this package. In particular, do not delete or replace `.git`, environment files, `node_modules`, `public/assets/`, GLB models, `styles.css`, `js/main.js`, `package.json` or Vite configuration.

The package contains the following cumulative feature files:

- `index.html`
- `calloria-mobile-navigation-v8176.css`
- `calloria-assessment-mobile-v8177.css`
- `calloria-accessibility-v8178.css`
- `js/calloria-mobile-navigation-core-v8176.mjs`
- `js/calloria-mobile-navigation-v8176.js`
- `js/calloria-assessment-mobile-core-v8177.mjs`
- `js/calloria-assessment-mobile-v8177.js`
- `js/calloria-accessibility-core-v8178.mjs`
- `js/calloria-accessibility-v8178.js` (v8.17.9 CSS-import hotfix retained)
- `js/calloria-assessment-viewport-v8181.js`
- `js/calloria-assessment-interaction-core-v8182.mjs`
- `js/calloria-assessment-interaction-v8182.js`
- `tests/` focused regression tests for the cumulative layers

## Expected application behaviour

- Mobile navigation retains five primary destinations and the More sheet for the rest.
- Assessment answer choices remain touch-friendly and vertically arranged on phones.
- Keyboard appearance moves the sticky assessment action rail above the visible viewport inset where supported by the browser.
- Answer selections and identifiable question transitions are announced through one polite status region.
- An unanswered / invalid step that does not advance announces visible validation feedback, or a neutral prompt to review the current question.
- The accessibility interaction layer does not change answer state, score, progression or submission.

## Configuration

No database migration, Supabase change, Edge Function, API secret, provider setting, environment variable or new npm dependency is required.

## Validation after merge

Use the existing project release workflow to run the full application checks and Vite production build. Then inspect the recruitment flow on desktop and an actual phone, including TalkBack / VoiceOver where available. Do not consider the application production-verified until the full build and live deployment complete successfully.

## Scope

This is a cumulative enhancement overlay, not a full copy of the CALLORIA application. The existing application core, business logic, styles, deployment configuration and 3D assets remain untouched.
