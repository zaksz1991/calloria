# CALLORIA Source Review — v8.17.6 scope

## Files reviewed

- `index.html`
- `styles.css`
- `js/main.js`
- `vite.config.js`
- `package.json`
- `README.md`
- `CHANGELOG.md`
- `PRODUCT-ROADMAP.md`

## Verified findings

### 1. Main phone navigation was not discoverable at a glance

The main app exposed 17 navigation destinations in its sidebar. At phone widths, the existing CSS converted that entire set into one horizontally scrollable bottom bar and assigned each item a minimum 45px width. The navigation therefore exceeded common phone viewport widths and made several workspaces available only after horizontal scrolling.

### 2. Existing routing can be reused safely

The main application uses delegated document-level click handling for `.nav-item[data-view]`. The new dock and More-sheet controls retain those classes and route IDs, so the change does not create a second routing implementation or alter the main app state model.

### 3. Assessment navigation must remain separate

The repository already contains dedicated mobile assessment work. The new dock is suppressed while `calloria-assessment-mode` is active so it does not compete with assessment answer controls or the assessment's own Continue/review controls.

### 4. Release documentation was behind the source line

The repository README described only the v8.17.5 CI diagnostics change. The root changelog still opened with v6.76, while the roadmap continued to identify v1.5–v1.8 as future phases. The in-app footer also displayed `BUILD 1.4.0`. This package updates the README and roadmap, provides a changelog entry to prepend without deleting history, and changes the in-app label to v8.17.6.

### 5. Existing release checks are retained

The project declares Node 22.x and already defines `npm run check`, `npm test`, `npm run build`, prebuild integration/navigation gates and a post-build artifact audit. This package adds a focused test file; it does not replace or bypass the existing release gates.

## Deliberately unchanged

- `package.json` and its version `0.3.0` — this value may be part of existing manifest checks and is not automatically the same as CALLORIA's internal release label.
- `vite.config.js` and its plugin order / 20-page application entry map.
- Existing page-specific mobile plugins.
- Existing 3D, GLB, Three.js, CRM, customer operations, routing, QA, workforce, Supabase and Edge Function code.
- All credentials, hosting settings, database migrations and public assets.
