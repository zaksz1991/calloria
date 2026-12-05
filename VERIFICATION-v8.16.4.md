# Verification — FLOORSHIFT 3D v8.16.4

## Automated checks performed

| Check | Result |
|---|---:|
| Node integration/regression tests | 16 passed, 0 failed |
| Chromium responsive assertions | 82 passed, 0 failed |
| Responsive viewports | 8 |
| Document horizontal overflow | 0 detected in fixture matrix |
| CSS parser errors | 0 |
| JavaScript syntax checks | Passed |
| ZIP integrity | Passed |

## Browser coverage

- 320×740, 360×800, 390×844 and 430×932 phone viewports.
- 844×390 landscape.
- 768×1024 tablet.
- 1024×768 and 1280×800 desktop.

Assertions cover chat-first entry, collapse/expand state for the product/privacy view, desktop restoration, header menu and Escape/focus restoration, the original case-open and case-track action bridge, reference input fit, case dialog fit, optional contact field hidden/visible/reset states, consent scroll flow, reachable submit control, enquiry textarea fit and page horizontal overflow.

## Build-gate recovery

The v8.16.2 Vercel failure occurred because the validator required the literal source text `Authorization:` while the actual workbench at commit `984beda` used a quoted JavaScript object key: `'Authorization':`. The included corrected validator recognizes quoted or unquoted property spelling and still checks that its value is a Bearer token using `session.access_token`.

The included Node tests exercise the actual quoted production form, unquoted and double-quoted forms, and reject static API-key / wrong-session / Basic-auth forms.

## Source and implementation scope

The v8.16.4 browser checks use a synthetic fixture that reproduces inspected Customer Care markup and existing CSS class structure. The fixture runs the v8.16.4 CSS/runtime, with the existing case-open and tracking event behavior represented locally. It does **not** execute the production Supabase client, Groq inference or live support-case Edge Function.

## Not performed

- Full Vite production build against the complete repository and installed dependencies.
- GitHub Actions or Vercel deployment.
- Live customer-care messages or real Supabase case creation/status lookup.
- Physical Android or iPhone device testing.
- Real mobile keyboard testing on iOS Safari / Android Chrome.

The 16 Node tests and 82 Chromium fixture assertions are not evidence of a successful production deployment or complete mobile certification of the CALLORIA application.
