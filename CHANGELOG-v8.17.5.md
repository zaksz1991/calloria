# v8.17.5 — Public CI Failure Evidence

## Defect addressed

The repository's v8.17.4 regression test expects failing assertion details to appear in `GITHUB_STEP_SUMMARY`. Inspection of the current `tools/calloria-node-test-diagnostic-v8172.mjs` showed that the summary only listed failing files and log names. Failure excerpts were printed to the console and saved in artifacts, but were not appended to the Markdown job summary.

## Change

The diagnostic runner now adds bounded, redacted excerpts from each individually failing test file to `summary.md` and `GITHUB_STEP_SUMMARY`. If the aggregate suite fails but all files pass in isolation, the summary shows an aggregate-only excerpt and explicitly avoids reporting per-file failures.

## Preserved behaviour

- Aggregate suite remains the first test gate.
- Per-file isolation runs only after aggregate failure.
- The diagnostic runner exits non-zero whenever the aggregate suite fails.
- No tests are skipped, retried as passing, quarantined or softened.
- Full redacted logs remain available in artifacts.
- The existing workflow command and path remain unchanged.
