# Source review — CALLORIA v8.17.9

## Evidence reviewed

The supplied Vercel build log shows that install preflight, navigation audit, v8 integration audit and the 52-test cumulative recovery suite passed. Vite then stopped because `js/calloria-accessibility-v8178.js` attempted to import `./calloria-accessibility-v8178.css`, while the stylesheet is stored at the repository root and linked by `index.html`.

## Root cause

Relative imports inside `js/calloria-accessibility-v8178.js` resolve relative to the `js/` directory. The `./` CSS path therefore points to a non-existent file under `js/`. The existing mobile-navigation module demonstrates the root-relative pattern used elsewhere (`../...css`), while the HTML shell already includes a root stylesheet link.

## Repair

The hotfix removes the redundant CSS import from the accessibility runtime. The existing HTML stylesheet link remains authoritative. No application feature or business logic is rewritten.

## Scope limitations

This is a one-file source correction plus one regression test and documentation. It does not claim that a new Vercel build has been run or that a production deployment has succeeded.
