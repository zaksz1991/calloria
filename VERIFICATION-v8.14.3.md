# v8.14.3 Verification Report

## Source basis

Reviewed current public `main` HTML/CSS structures for Agent Desk, Case Desk, Customer 360, Customer Care, Performance, Workforce and Voice Practice. The confirmed mismatch was that the mobile runtime enhanced generic header navigation, but the shared stylesheet styled only selected named classes. The Case Desk and Customer 360 headers use plain `nav` elements; Customer Care uses a `.header-meta` div.

## Checks run in the package workspace

- Focused Node regression tests: **15 passed, 0 failed** (8 v8.14.3 contracts and 7 retained v8.14.2 contracts).
- JavaScript syntax: **passed** for the shared mobile runtime and Vite plugin.
- CSS parsing: **52 top-level rules, 0 parser errors** using `tinycss2`.
- Headless Chromium fixture smoke test: **passed at 320x740, 360x800, 390x844, 430x932, 844x390 and 1100x800**. Four actual header DOM variants were exercised. Checks covered viewport overflow, open/close, drawer bounds, minimum link height, Escape focus restoration, outside-click close and desktop navigation restoration.
- ZIP integrity: **passed** (`unzip -t` reported no errors).

## Not run / not established

- Full repository Node test suite.
- Full Vite production build and post-build artifact audit.
- GitHub Actions or Vercel deployment.
- Live production-route browser testing across all pages and target viewport widths.
- Physical Android/iPhone touch testing.
- Signed-in/authenticated interaction flows.

## Release status

Prepared overlay; not deployed. This repairs a concrete header navigation selector mismatch only. It does not certify complete mobile responsiveness across the simulator, recruitment, 3D workplace, agent operations, CRM, supervisor/QA, digital channels or career progression.
