# FLOORSHIFT 3D / CALLORIA v8.15.3

A targeted correction for the Case Desk / Customer 360 v8.15.2 Vite integration gate.

**Required production change:** replace `build/calloria-case-crm-mobile-v8152.mjs` only. The plugin is already registered in the `vite.config.js` shown by the supplied Vercel log; do not replace that config for this correction.

The bug was an incorrect validation assumption. `.case-editor` is created inside the Case Desk workbench when a case is selected; it is not part of the initial HTML. The corrected gate validates the marker in the workbench source.

See `BUILD-FAILURE-ANALYSIS-v8.15.3.md`, `INSTALL-GITHUB-v8.15.3.md` and `VERIFICATION-v8.15.3.md`.
