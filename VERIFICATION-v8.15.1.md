# v8.15.1 verification report

## What was inspected

The patch was derived from the current public CALLORIA `main` source on 5 December 2026. The Agent Desk source has a top navigation with multiple destination links, a `#new-item-dialog` / `#new-item-form` manual work-item form and a workbench queue/interaction/tools layout. The dialog is a direct child of `body`, outside `.desk-shell`; the new dialog CSS and runtime deliberately target that actual structure.

## Results

| Verification | Result |
|---|---:|
| Node unit/integration tests | 9 passed, 0 failed |
| Chromium fixture checks | 166 passed, 0 failed |
| Responsive viewport/orientation cases | 8 |
| CSS parser errors | 0 |
| JavaScript syntax errors | 0 |
| ZIP integrity | Passed |

### Browser viewports

320×740, 360×800, 390×844, 430×932, 844×390 landscape, 768×1024 tablet, 1024×768 compact desktop and 1280×800 desktop.

### Browser assertions

- No document-level horizontal overflow in the tested fixture viewports.
- Mobile navigation is hidden before activation and opens from the menu control.
- Expanded/collapsed state is exposed through ARIA attributes.
- Focus moves into the menu, Escape closes it and returns focus to the toggle, and activating a destination closes the menu.
- The menu itself does not overflow horizontally.
- The desktop menu remains visible; compact desktop menu links wrap without widening the document.
- The manual work-item dialog remains within the viewport.
- Mobile form fields stack into one column and use 16px text / touch-friendly sizing.
- The dialog content scrolls separately from the action footer.
- The create button remains bound to the original form, stays in a stable visible action area while the form scrolls, and does not overlap form content.
- No browser runtime errors were recorded in the fixture checks.

## Limits

The browser checks use a synthetic fixture that mirrors the verified Agent Desk DOM shape. They do not exercise the live Supabase session, server-side create-item function, current customer data, Vercel deployment or a physical Android/iPhone browser. The full production Vite build was not run because the complete repository and dependency tree were not present in the test workspace. GitHub Actions, deployment and the live production route were not tested.

This report therefore establishes package-level integration checks and fixture-level responsive behavior only. It does not certify the entire CALLORIA app as mobile responsive or claim that this patch is deployed.
