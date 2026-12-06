# CALLORIA v8.20.19 — UMD Diagnostic Wiring Completion

This release completes the v8.20.18 Node UMD test-loader integration that was prepared but not fully connected to the live npm test/preflight/diagnostic paths. It ensures the loader is applied consistently to the npm test script, build preflight, aggregate serial test run and every isolated per-file diagnostic rerun.

No browser engine, Vite plugin, production page, migration, environment secret or asset binary is changed.
