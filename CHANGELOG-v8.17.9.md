# CALLORIA v8.17.9 — Accessibility CSS build hotfix

## Defect corrected

The v8.17.8 accessibility runtime imported `./calloria-accessibility-v8178.css` from inside `js/`, but the stylesheet is stored at the project root and already linked by `index.html`. Vite therefore failed to resolve the CSS import during the production build.

## Change

- Removed the redundant, incorrectly scoped CSS import from `js/calloria-accessibility-v8178.js`.
- Kept the existing root stylesheet and its `index.html` link as the single stylesheet-loading path.
- Added three regression checks for the bad import, the root stylesheet link/file and the remaining helper-module path.

## Scope

No gameplay, recruitment, CRM, contact-centre operations, Supabase, environment variables, Vercel settings, dependencies or database migrations are changed.
