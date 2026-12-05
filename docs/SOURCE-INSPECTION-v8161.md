# Source inspection — v8.16.1 Support Router

Inspected current public `main` source:

- `support-router.html`: guest public page; `.topbar` and plain `<nav>`, `.hero`, `.trust-row`, `.content-grid`, `.form-panel`, dynamic `#platform-options`, `#route-form`, intent/language/subject/summary inputs, required `#storage-consent`, self-service and safety panels, private `#track-form`, one-time-code input and `#track-result`.
- `styles/support-router.css`: desktop two-column request + side information, three-column platform selector and three-column status form; existing 820px and 560px breakpoints.
- `js/support-router-workbench.js`: `renderPlatforms()` dynamically replaces product buttons after selection; `renderSelectedHelp()` updates official product destination; `validateCustomerRequest()` is called before `submit_request`; `request_status` verifies private tracking; `renderCreated()` renders request reference and one-time code with copy action.
- `js/routing-engine.js`: `PLATFORMS`, `validateCustomerRequest()`, `redactSensitive()` and request rules.
- `vite.config.js`: `supportRouter` is an existing named Rollup input; v8.16.1 is registered after v8.16.0 Sales Desk mobile plugin.

The added runtime is presentation-only. It does not shadow the form submission, endpoint, validation, consent or tracking code processing. A small focus-restoration handler compensates for the existing product card renderer replacing the clicked button node.
