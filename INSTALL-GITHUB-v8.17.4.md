# Installation — v8.17.4 public CI diagnostics

## Purpose

The existing workflow runs on commit `db4bb40` expose only the failed test step to unauthenticated viewers, while the detailed diagnostic ZIPs are behind GitHub's artifact download UI. This update puts a concise, redacted failure summary into the GitHub Actions job summary so the failure can be inspected from the run page without downloading or attaching artifacts.

## Replace one file

Replace the repository file:

`tools/calloria-node-test-diagnostic-v8172.mjs`

with the same-named file in this package.

## Add one regression test

Add:

`tests/calloria-v8174-public-diagnostic-summary.test.mjs`

No workflow YAML, application source, `vite.config.js`, dependencies, environment variables, Supabase configuration, migrations, or model assets need to change. Both workflows already invoke this diagnostic runner and upload its output.

## What remains enforced

- The aggregate suite runs first.
- Per-file isolation runs only when the aggregate fails.
- An aggregate failure continues to exit non-zero.
- No test is skipped or quarantined.
- Secrets detected by environment-variable name and common token patterns are redacted before the job summary is written.

## Commit

Commit the replacement runner and new test together on `main`. The two existing production workflows will pick up the runner change on their next run.
