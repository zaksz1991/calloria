# FLOORSHIFT 3D / CALLORIA v8.17.0
## Supervisor Command Centre + Customer Promise Control — Mobile Upgrade

A targeted, presentation-only mobile layer for the Supervisor Desk and Customer Promise Control views inside the existing `index.html` simulator shell.

### Delivered

- Supervisor queue-intake controls reorganised into stacked phone layouts.
- Voice and digital queue-triage controls reflow into touch-sized two-column forms.
- Escalation metrics, intervention cards, evidence forms and ownership-reassignment controls adapted for narrow screens.
- Shift-handover composition, pending acceptance/cancellation controls and handover history reorganised for mobile.
- Customer Promise risk portfolio's seven-column table converted into labelled cards on phones.
- Owner workload/exposure's six-column table also converted into labelled cards on phones; this avoids the cramped, horizontally scrolling owner table seen in the original narrow-screen layout.
- Both table empty states remain readable without misleading field labels.
- Promise escalation reviewer/recovery forms stack vertically on phones.
- Existing desktop tables and two-column workspace are restored at wider viewports.

### Workflow boundaries

This package does not change the supervisor queue engine, demand simulation, arrival controls, triage/audit handlers, escalation ownership rules, handover acceptance/cancellation logic, commitment risk calculations, callback completion rules, authentication, data persistence or Supabase integrations. It only changes responsive presentation.

### Package contents

- `vite.config.js` — cumulative Vite integration configuration with v8.17.0 registration.
- `build/calloria-organization-admin-mobile-v8168.mjs` — carries forward the v8.16.9 class-token build-gate correction.
- `public/calloria-organization-admin-mobile-v8168.css` — retained Organisation Administration mobile layer.
- `build/calloria-supervisor-command-centre-mobile-v8170.mjs` — integration/markup validator and index stylesheet injector.
- `public/calloria-supervisor-command-centre-mobile-v8170.css` — responsive Supervisor/Promise Control layer.
- `tests/` — Node integration/regression tests, browser fixtures and Playwright smoke runner.
- `evidence/` — screenshots generated from synthetic fixtures.
- Build, acceptance, source inspection and verification reports.

### Verification status

- Node tests: 27 passed, 0 failed.
- Chromium fixture assertions: 128 passed, 0 failed.
- Viewports: 320, 360, 375, 390, 430, 844×390, 768×1024, 1024×768 and 1280×800.
- CSS parser errors: 0.
- JavaScript syntax checks: passed.
- ZIP integrity: recorded in the package verification report.

The browser fixtures reproduce the inspected production renderer structure; they are not the live authenticated application. No full Vite production build, GitHub Actions run, Vercel deployment or physical Android/iPhone test is claimed.

### Installation boundary

This is a **cumulative targeted overlay, not a full repository replacement**. It assumes the earlier v8.16.3–v8.16.9 build/mobile layers have been installed. Follow `INSTALL-GITHUB-v8.17.0.md` and preserve all unlisted repository files.
