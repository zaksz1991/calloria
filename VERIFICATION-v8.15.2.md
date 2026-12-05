# v8.15.2 verification report

## Completed checks

| Check | Result |
|---|---:|
| Node integration/regression tests (v8.15.1 + v8.15.2) | 19 passed, 0 failed |
| Chromium fixture checks | 164 passed, 0 failed |
| Viewport configurations | 8 |
| Target workspaces | 2 |
| CSS parser errors | 0 |
| JavaScript syntax checks | Passed |
| ZIP archive integrity | Passed after packaging |

### Chromium viewport matrix

320 × 740, 360 × 800, 390 × 844, 430 × 932, 844 × 390 landscape, 768 × 1024 tablet, 1024 × 768 compact desktop and 1440 × 900 desktop.

The 164 assertions cover navigation visibility/open/close/Escape/focus restoration, case selection and return-to-queue, Customer 360 profile selection and return-to-search, mobile dialog dimensions/scrollability/action reachability, and horizontal overflow checks across both pages.

## Source inspection

The public `case-desk.html` page uses `.desk-header nav`, `.queue-toolbar`, `.desk-grid`, `#case-list` and `#case-detail-panel`; its workbench redraws case details and a live case editor after queue selection. The original two-column desk is transformed to one-column at phone/tablet widths, but the long list still precedes the selected detail. v8.15.2 adds a focused selection/back transition without replacing the original workbench behavior.

Customer 360 uses `.crm-header nav`, `.crm-grid`, `.sidebar-card`, `.profile-card`, `#profile-content` and native dialogs for create-contact, identity, verification and interaction workflows. The existing profile/search transition is preserved; the new runtime watches the real profile visibility state and supplies a return-to-search control.

## Not completed / not claimed

- No full Vite production build: the complete repository checkout and dependency tree were not available in this package workspace.
- No GitHub Actions run, Git push, Vercel deployment or production build log was obtained.
- No live deployed Case Desk/Customer 360 browser session or authenticated Supabase-backed end-to-end workflow was run.
- No physical Android/iPhone test was performed.
- Browser evidence images are synthetic fixture captures, not production screenshots.
- This release does not certify the complete CALLORIA application as mobile-ready.

## Package scope

Cumulative targeted overlay. It retains the v8.15.1 Agent Desk plugin and related assets, adds the v8.15.2 plugin/CSS/runtime, updates `vite.config.js`, and includes tests/docs/evidence. It still depends on v8.15.0, v8.14 and core repository files already being installed.
