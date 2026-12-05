# v8.14.0 Verification Report

## Source inspected

Public `main` repository HTML and configuration were inspected, including `index.html`, `agent-desk.html`, `customer-care.html`, `performance.html`, `workforce.html`, `voice-simulator.html`, `styles.css` and `vite.config.js`. The configured Vite build has 20 HTML pages plus the chat widget entry. The main simulator's navigation contains numerous operations, career and management views; staff pages have independent headers, navigation and workspace shells.

## Local focused checks

- Vite plugin HTML injection contract: passed.
- Injection idempotency contract: passed.
- Responsive breakpoint and safe-area coverage contract: passed.
- Simulator/recruitment/operations/workforce selector coverage contract: passed.
- Runtime navigation/table/overflow-audit contract: passed.

## Not run / not established

- Full repository Node test suite.
- Vite production build and post-build artifact audit.
- GitHub Actions after merge.
- Vercel preview or production deployment.
- Visual browser walkthrough at 320/360/390/430px.
- Physical Android/iPhone testing.
- Screen-by-screen acceptance of all 20 HTML entries.

## Important limitation

The available workspace did not contain a fresh full clone of the current `main` branch. Therefore this package is an additive integration overlay, not a rebuilt complete project archive. It has not been represented as a finished mobile-responsiveness certification.
