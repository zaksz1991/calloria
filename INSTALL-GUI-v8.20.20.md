# CALLORIA v8.20.20 — GUI Installation

**Target repository:** `zaksz1991/calloria`  
**Branch:** `main`  
**Release:** Legacy Test-Contract Reconciliation — Batch 1

## This package supersedes the separate v8.20.18 and v8.20.19 overlays

It contains the UMD loader, diagnostic-runner wiring, preflight/manifest integration and the current test updates. Do not install v8.20.18 and v8.20.19 separately if you are installing this package.

## Install using GitHub Desktop and File Explorer

1. Back up the existing CALLORIA local repository folder.
2. Download and extract `CALLORIA-v8.20.20-Legacy-Test-Contract-Reconciliation.zip`.
3. Open the existing `zaksz1991/calloria` repository in GitHub Desktop.
4. Select **Repository → Show in Explorer**.
5. Copy the extracted package contents into the existing repository root, merging folders. Do not copy an extra outer wrapper folder.
6. Allow these files to be added or replaced at their matching paths:
   - `package.json`
   - `tools/calloria-build-preflight.mjs`
   - `tools/calloria-node-test-diagnostic-v8172.mjs`
   - `tests/helpers/calloria-public-umd-loader-v82018.mjs`
   - `tests/calloria-public-umd-loader-v82018.test.mjs`
   - `tests/calloria-diagnostic-loader-wiring-v82019.test.mjs`
   - The 18 test files listed in `CHANGELOG-v8.20.20.md`.
   - The included release notes and `docs/UMD-TEST-HARNESS-NOTES.md`.
7. Preserve `.git`, `public/assets/`, all existing app/3D runtime files, Supabase configuration, local environment files and any uncommitted work. This is an overlay, not a complete repository replacement.
8. In GitHub Desktop, inspect the changed-file list and verify that no application runtime, asset binary or migration has been deleted.
9. Commit with summary: `CALLORIA v8.20.20 — reconcile legacy test contracts`. Push to `main` to trigger the existing production workflows.

## What the next Actions run must establish

- `npm install` passes the install preflight.
- `npm test` runs with the UMD preload and serial file concurrency.
- Any remaining failures are captured by aggregate and per-file diagnostics.
- Source/integration checks and Vite build continue independently according to the existing CI workflow.

Do not treat the local package checks as the complete repository test result. Download the new `calloria-node-test-diagnostics-*` artifact from the resulting production-build workflow and use its summary to identify the next unresolved group.
