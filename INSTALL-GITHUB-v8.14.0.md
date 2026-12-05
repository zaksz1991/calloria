# FLOORSHIFT 3D v8.14.0 — Mobile-First Interface Rebuild

**Target repository:** `zaksz1991/calloria`  
**Branch:** `main`  
**Target domain:** `https://calloria.vercel.app`  
**Package type:** Targeted integration overlay. This is not a complete repository snapshot.

## Purpose

This release adds one shared responsive layer to every Vite HTML entry, rather than another one-screen CSS patch. It targets the simulator shell, recruitment and assessment screens, agent desk, queue and case pages, voice and digital-channel workspaces, performance/career, workforce, customer care, operations intelligence, knowledge operations, routing and asset inspection.

The layer is additive: existing desktop styling and business logic remain in place. It adds mobile layout rules, safe-area handling, an accessible collapsible header navigation, responsive table wrappers and a browser-side horizontal-overflow audit.

## Files to merge

Copy these files into the existing repository, preserving their paths:

- `build/calloria-mobile-first-rebuild-v814.mjs` — new Vite HTML integration plugin.
- `public/calloria-mobile-first-v814.css` — new app-wide responsive stylesheet.
- `public/calloria-mobile-first-v814.js` — new shared mobile interaction/audit runtime.
- `tests/calloria-mobile-first-rebuild-v814.test.mjs` — new focused tests.

Then apply the two-line plugin registration shown in `vite.config.mobile-first-v814.patch`:

1. Add the import beside the other Vite plugin imports.
2. Add `calloriaMobileFirstRebuildPluginV814()` after the existing production integration gate in the `plugins` array.

Do not replace `vite.config.js` wholesale. Preserve all existing plugin imports, order, Vite entries, Three.js chunk configuration and server settings. Do not replace `index.html`, `styles.css`, existing mobile CSS, JS application logic, the `.git` directory, `public/assets/`, GLB files, environment variables or Supabase configuration.

## Focused verification

With the files merged, run the focused test through the repository's normal test runner:

`node --test tests/calloria-mobile-first-rebuild-v814.test.mjs`

Then run the existing complete project checks and Vercel production build. Passing these focused tests does not prove visual or touch usability on a real phone.

## Browser acceptance

After a successful preview deployment, open the simulator and every independent staff/customer HTML page listed in `vite.config.js`. Inspect each at 320, 360, 390 and 430 CSS-pixel widths, plus tablet and desktop. Repeat in portrait and landscape.

On any page, open the browser console and inspect `window.__CALLORIA_MOBILE_AUDIT__`. It reports viewport dimensions, document width, horizontal-overflow status and up to 30 elements extending beyond the viewport. This is a diagnostic aid; it is not a substitute for visual inspection.

## Required product checks

- New applicant: application form, aptitude questions, answer controls, Next/Back, practical-call assessment, result and employment offer.
- Employed agent: 3D floor entry, joystick/look controls, station prompt, agent workstation and every major operations view.
- Operations: inbound/outbound queues, customer transcript, CRM/case details, knowledge base, email composer, live-chat composer, callback and wrap-up.
- Management: supervisor queues, QA, performance/career, workforce and organisation administration pages.
- Public: customer care, support router and all public entry/launch screens.

No control may be clipped, hidden beneath the bottom navigation, or unreachable by touch. No page may require horizontal scrolling except deliberately scrollable tables and horizontal navigation docks.

## Known limits

The authoring workspace did not contain a fresh complete clone of the current GitHub main branch, and a full Vite build or real-device browser session could not be run here. The plugin and its CSS/runtime are tested as isolated assets only. The full application is not declared mobile-responsive until the browser acceptance matrix is completed and evidence is captured for each screen and device width.
