# CALLORIA v8.18.0 — Verification

## Focused regression run

Executed against a merged v8.17.9-integrated verification workspace using the Node test runner.

- Tests: 7
- Passed: 7
- Failed: 0
- Skipped: 0

Coverage:
- Desktop base rules do not impose the mobile one-column answer grid or sticky action rail.
- The 760px mobile breakpoint retains stacked answer choices, touch target sizing, safe-area padding and sticky actions.
- The 380px compact-phone fallback remains full-width.
- The short-landscape layout releases the sticky action rail.
- Existing assessment detector/action functions remain the linked runtime contract.
- The main page retains assessment CSS/runtime references and shows the v8.18.0 label.
- CSS braces are balanced.

## Not verified

- Full `npm test` suite.
- Full Vite production build.
- Browser-rendered desktop/tablet/mobile layouts.
- Physical Android/iOS device testing.
- Live Vercel deployment.

A passing focused source test is not a production release certification.
