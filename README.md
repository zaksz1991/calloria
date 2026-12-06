# CALLORIA v8.20.18 — Node UMD test loader

A narrowly scoped Node 22 test-only compatibility patch based on the uploaded GitHub Actions diagnostics from commit `8406dee`.

The loader classifies an explicit allowlist of classic browser UMD modules under `public/` as CommonJS while Node runs automated tests. It does not modify browser runtime code, Vite bundling, production output or application behaviour.

Read `ROOT-CAUSE-TRIAGE.md`, then apply `PATCH-INSTRUCTIONS-v8.20.18.md` and `INSTALL-GUI-v8.20.18.md`.

**Scope:** two new test files plus surgical edits to the npm test command, build preflight, diagnostic runner and test contract. The stale npm preflight fixture is supplied as a complete replacement. This package does not claim to resolve the full 615-failure report.
