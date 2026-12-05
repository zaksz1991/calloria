# CALLORIA / FLOORSHIFT 3D v8.15.3 — Vercel Build Failure Analysis

## Deployment that failed

- GitHub commit in the supplied Vercel log: `a0be31a`
- Vercel CLI: `68.6.0`
- Node: `22.x` (the package engine pin was respected)
- Dependency install: passed; zero npm vulnerabilities reported
- `calloria-build-preflight.mjs --install`: passed
- `calloria-build-preflight.mjs --build`: passed
- Navigation integrity audit: passed (20 pages, 17 home views, 206 local references)
- v8 integration audit: passed (11 ordered workforce plugins, 20 HTML pages, 21 build entries)
- Failure stage: Vite plugin `configResolved`, before Rollup bundling

## Root cause

The v8.15.2 Case/CRM Vite plugin treated `class="case-editor"` as static HTML markup and required it to appear in `case-desk.html`.

That assumption does not match the production implementation:

- `case-desk.html` contains the persistent `#case-detail-panel` host.
- `js/case-desk-workbench.js` creates the case detail form only after a staff member selects a case. Its renderer constructs the form with `node('form', undefined, 'case-editor')`.

The validator was checking a dynamically generated class in the wrong source file. The application markup and workbench were not missing the editor; the build gate was checking the static shell as though the editor were present at initial page load.

## Correction

The corrected plugin keeps the static HTML checks for the header, brand, case list and detail-panel host. It moves the `case-editor` contract check to `js/case-desk-workbench.js`, where that dynamic class is actually defined.

The validator remains strict: it still fails when the renderer source no longer contains the dynamic editor marker. This corrects the false negative without removing the integration guard.

## Scope

No changes are made to:

- `case-desk.html`
- `js/case-desk-workbench.js`
- `styles/case-desk.css`
- Customer 360 HTML, CSS or workbench logic
- Supabase functions, schema, RLS, authentication or secrets
- Agent Desk mobile files

The only required production-file replacement is `build/calloria-case-crm-mobile-v8152.mjs`. The Vercel log confirms that the plugin is already registered in Vite, so `vite.config.js` does not need to be replaced for this correction.
