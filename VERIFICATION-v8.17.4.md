# Verification — v8.17.4

This package's tests are designed to run under the repository's Node 22 environment.

The three new tests cover:

1. A deliberately failing Node test: the isolated failure name and assertion message appear in `summary.md` and `GITHUB_STEP_SUMMARY`, and the runner exits 1.
2. A passing fixture: aggregate PASS is reported and isolation is not run.
3. Secret redaction: a test secret in the spawned process environment is not present in either public summary.

These are isolated fixture tests. They do not claim the full CALLORIA repository suite passes, do not reproduce the unknown failing test from runs #85/#234, and do not prove a Vite build or Vercel deployment.
