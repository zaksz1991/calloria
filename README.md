# FLOORSHIFT 3D v8.17.1 — Final Integration Diagnostics

This is a targeted CI diagnostics overlay for the existing `zaksz1991/calloria` repository. It does not add another product module or alter application runtime code.

The latest public GitHub Actions production-build run (`8.17 #81`, commit `c55556e`, 5 December 2026) failed at **Run the complete Node test suite**, before `npm run check` and `npm run build` could execute. The preceding run (`8.16.9 #80`, commit `9ab9df6`) failed at the same step. The public run summary exposes the failing step but not the individual test output without an authenticated GitHub session.

This overlay changes the production-build workflow to run the same test-file set one file at a time, preserve each test's stdout/stderr, and upload a per-file diagnostic artifact even when the test step fails. The overall exit status remains non-zero if any test file fails. This improves diagnosis; it does not hide, skip, or waive failures.

## What this package does not do

- It does not change the Node tests or mark tests as skipped.
- It does not bypass `npm run check` or `npm run build`.
- It does not change Supabase, authentication, business logic, Vite plugins, GLB assets, or app data.
- It does not prove the whole product is complete or production-ready.
