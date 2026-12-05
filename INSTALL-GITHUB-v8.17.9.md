# CALLORIA v8.17.9 — Build hotfix installation

**Target:** existing CALLORIA v8.17.8-integrated project  
**Type:** targeted source hotfix, not a full application replacement  
**Database/configuration:** no changes

## Apply only these files

1. Replace `js/calloria-accessibility-v8178.js` with the file in this package.
2. Add `tests/calloria-v8179-css-resolution.test.mjs`.
3. Keep the existing root file `calloria-accessibility-v8178.css` and the existing `index.html` stylesheet link unchanged.
4. Keep all other application files, assets, `.git`, environment files, Supabase and Vercel settings unchanged.

## Why this fixes the reported build error

The failing runtime used a relative CSS import beginning with `./` from inside `js/`. That pointed Vite to `js/calloria-accessibility-v8178.css`, which does not exist. The stylesheet is at the project root and is already loaded from `index.html`. The hotfix removes only the redundant, invalid import; it does not remove the stylesheet or any accessibility behaviour.

## Verification

Run the repository's usual checks without bypassing preflight:

- `npm run check`
- `npm test`
- `npm run build`

The build must complete past Vite module transformation and the existing post-build asset audits. A successful package-level regression test is not a substitute for the full repository build.

## Acceptance checks

1. The Vercel build no longer reports `Could not resolve "./calloria-accessibility-v8178.css"`.
2. The accessibility CSS still loads from the existing `index.html` link.
3. The skip link, visible focus outline, reduced-motion, increased-contrast and forced-colour rules remain in effect.
4. Existing mobile navigation, assessment and gameplay modules remain unchanged.
