# Verification report — v8.16.2 Operations Intelligence Mobile

## Scope
This release is an entry-scoped responsive enhancement for `operations-intelligence.html`. It makes the Operations Command Centre usable on phones and tablets: responsive metrics, department/provider result cards, chart navigation and compact staff navigation.

## Source contracts inspected
The build plugin checks the existing HTML, original stylesheet, workbench and engine files. It confirms the login/workspace boundary, aggregate dashboard sections, Supabase password sign-in, bearer-token call to `calloria-operations-intelligence`, personal-vs-team banner, metric normaliser exports and 60-second visibility-aware refresh source contract. The plugin injects only its CSS and runtime into the Operations Intelligence page.

## Local verification results
- Node plugin/integration tests: 12 passed, 0 failed.
- Chromium synthetic-fixture browser checks: 58 passed, 0 failed.
- Responsive viewports: 9 sizes from 320×740 through 1280×800, including 844×390 landscape and 768×1024 tablet.
- CSS parser: 0 syntax errors.
- JavaScript `node --check`: passed for updated Vite config, new Vite plugin and new runtime.
- ZIP integrity: checked after archive creation.

Browser checks include mobile nav open/close, Escape and focus restoration, backdrop and link dismissal, table data-label hydration after table rerender, mobile table cards, accessible chart regions, 90-day chart internal scrolling without document overflow, 320px login fit, mobile panel layout and desktop navigation/layout.

## Evidence limitation
Browser tests and screenshots use synthetic aggregate values in the included fixture. They do not show a live authenticated deployment and do not use real staff/customer information.

## Not performed
A complete Vite build against the full Calloria repository, GitHub Actions, Vercel deployment, authenticated production sign-in, live Supabase/Edge Function requests, role-scoped real reports, assistive-technology audit or physical Android/iPhone testing.
