# v8.13.0 Verification Record

## Verified in the package workspace

- Shift evidence engine tests: **6 passed, 0 failed**.
- Vite transform/plugin tests: **4 passed, 0 failed**.
- JavaScript syntax checks: passed for the new engine, browser module, Vite plugin and test modules.
- The plugin transform tests confirm outbound, digital and shift-close events are injected once; repeated transforms are idempotent; changed/missing source anchors fail closed; only `/index.html` receives the browser module.
- The engine tests cover inbound, outbound and digital outcomes, deduplication, QA averages, shift closure/adherence, malformed versions and removal of raw case/contact references from exports.

## Source contracts verified against the public repository

- `.nvmrc` currently contains `22.16.0`.
- `package.json` declares `engines.node: 22.x` and the preflight explicitly rejects install attempts on a Node major other than 22.
- The public production regression workflow still selects Node 24, which conflicts with the install preflight; the included workflow replacement selects `.nvmrc`.
- The current `vite.config.js` registers the v8.9 recovery-portability plugin before the production integration gate. The v8.13 plugin is inserted between them and does not replace the workforce plugin suite or its entry map.
- Current `main.js` source includes the exact outbound case-save, digital case-save and shift-close anchors used by the new guarded transform. Existing first-shift bridge events are reused for inbound voice connection/case save and shift start.

## Not run / not claimed

- The full repository `npm install`, `npm run check`, `npm test` or `npm run build`.
- The complete import/navigation/preflight audits against a fresh repository checkout.
- GitHub Actions execution after merge.
- Actual production deployment, browser visual QA, physical-device testing or representative GPU performance measurement.
- Live telephony or external provider connectivity.

The test files are included in the repository's existing `tests/*.test.mjs` pattern. The v8.12.4 runtime-alignment test reads the repository-root `.nvmrc` and `package.json`; it could not be run from this isolated overlay folder because those root files are deliberately not included or replaced by this package.

The v8.13.0 ledger is a local simulated-work evidence feature. It does not modify operational business rules, award experience/bonus, change promotions, or become an official employee record.
