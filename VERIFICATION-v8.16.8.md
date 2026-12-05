# Verification — FLOORSHIFT 3D v8.16.8

## Results

| Check | Result |
|---|---:|
| Node integration tests | 11 passed, 0 failed |
| Chromium browser assertions | 76 passed, 0 failed |
| Responsive viewport sizes | 8 |
| CSS parser errors | 0 |
| `vite.config.js` syntax check | Passed |
| Plugin JavaScript syntax check | Passed |
| ZIP integrity | Passed after packaging |

## Browser viewports
- 320 × 740
- 360 × 800
- 390 × 844
- 430 × 932
- 844 × 390 landscape
- 768 × 1024 tablet
- 1024 × 768 compact desktop
- 1280 × 800 desktop

Checks cover document and view overflow, panel fit, role-matrix conversion, metrics and form column counts, touch-size form controls, cloud banner stacking, retained desktop table width, member cards and audit records.

## What the browser tests ran
Chromium opened `tests/fixtures/organisation-workspace-v8168.html`, a synthetic fixture assembled to match the inspected Organisation renderer classes and table structure. The package stylesheet was added to this fixture and measured at the viewport sizes above. Captured screenshots are fixture screenshots, not screenshots from the live app.

The Node suite verifies plugin metadata, plugin order, expected `index.html`/`js/main.js`/`styles.css` contracts, required CSS existence, root Vite base and idempotent HTML injection.

## Not verified
- Full `npm install` or `npm run build` against the complete repository.
- Vercel build/deployment, GitHub Actions or live `calloria.vercel.app` routes.
- Authenticated Supabase membership, role permissions, RLS, policy writes, invitations or audit records.
- Physical Android/iPhone behavior, mobile Safari auto-zoom or device rotation.

No claim of full-application mobile certification is made.
