# Verification report — v8.15.4

## Executed checks
- Node regression/integration suite: 25 passed, 0 failed. Includes the corrected v8.15.3 Case/CRM build-gate tests and the new v8.15.4 plugin/UI contract tests.
- Chromium/Playwright synthetic browser suite: 103 passed, 0 failed across 9 viewport sizes: 320×740, 360×800, 390×844, 430×932, 844×390, 768×1024, 900×700, 1024×768 and 1280×800.
- CSS parser: 0 errors in the v8.15.4 stylesheet.
- JavaScript syntax: passed for the updated Vite config, corrected Case/CRM build plugin, new Knowledge Operations Vite plugin and mobile runtime.
- ZIP integrity: checked after packaging.

## Browser coverage
The fixture checks navigation menu open/close and Escape focus restoration; record-library/editor view changes; back navigation; new-record view; back button clearance below the sticky topbar; action controls remain after editable content with no overlap; actions can be scrolled into view; announcements remain present; desktop panels stay visible; and horizontal overflow is absent.

## Important limitation
Browser tests run against a synthetic local HTML fixture constructed to match the inspected `knowledge-operations.html` structure and baseline styling. They do not exercise a real authenticated Supabase session, Edge Function, live record, staff role, live website or physical phone.

The complete repository was not present in this workspace. A full `npm run build`, GitHub Actions run, Vercel deployment and live production verification were not performed. The Vercel build error correction is unit-tested against a fixture and the corrected plugin source, but only the next full Vercel deployment can prove that the complete production build passes.
