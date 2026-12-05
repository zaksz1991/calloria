# GUI installation — FLOORSHIFT 3D v8.17.2

This package corrects the diagnostics integration in both production workflows. It is an overlay, not a full repository replacement.

## Files to add or replace

Add/replace these exact paths on the `main` branch:

1. `.github/workflows/calloria-production-build.yml` — replace the existing file.
2. `.github/workflows/calloria-production-gate.yml` — replace the existing file.
3. `tools/calloria-node-test-diagnostic-v8172.mjs` — add the runner.
4. `tests/calloria-node-test-diagnostic-v8172.test.mjs` — add its regression tests.
5. Add the four fixture files under `tests/fixtures/diagnostic-v8172/`.

## GitHub website steps

1. Open `https://github.com/zaksz1991/calloria` and select the `main` branch.
2. Open each existing workflow file under `.github/workflows/`. Use the pencil/Edit control, replace its complete contents with the matching package file, and commit the change.
3. For each new file, use **Add file → Create new file**, enter the exact path above, paste the corresponding package file contents, and commit.
4. For the four fixtures, create each file under `tests/fixtures/diagnostic-v8172/` using its exact filename.
5. Keep all existing unrelated workflow files and project files. Do not upload this package over the repository root as a replacement.

The two workflow replacements are both required. v8.17.1 only targeted the build workflow and omitted the separate regression-gate workflow. The two replacements preserve existing checks and build sequence. They only replace the plain `npm test` step with the diagnostic runner and add a report-upload step immediately after it.

## What to inspect after the commit

In GitHub → Actions, inspect both **CALLORIA production build** and **CALLORIA production regression gate**. Each run should show:

- `Run the complete Node test suite with aggregate and per-file diagnostics` (or the regression-gate variant).
- `Upload ... diagnostics even when tests fail`.
- On failure, a downloadable `calloria-node-test-diagnostics-...` artifact.

Download the artifact and provide `summary.md`, `summary.json`, `aggregate-test-run.log`, and the `.log` file(s) marked FAIL. The artifact will identify the exact failed test files and include the failing test names/assertions.

A failed aggregate test suite must still fail the workflow and prevent the production build from running. This is intentional.
