# CALLORIA v8.20.5 — CI Release-Gate Consolidation

A single cumulative CI overlay based on the publicly visible CALLORIA `main` branch at v8.20.1 / commit `3113e54` (checked 6 December 2026). It consolidates the pending v8.20.2, v8.20.3 and v8.20.4 CI changes. Install this package once; do not separately install those three earlier CI packages.

## What it does

- Runs the complete repository Node test-file set with explicit cross-file concurrency of one.
- Retains exact npm test file discovery, including `tests/commitment-engine-v69.test.cjs`.
- When the aggregate fails, reruns test files independently and creates redacted per-file logs.
- Adds bounded, redacted failure excerpts to the GitHub Actions step summary.
- Runs the complete Node tests, source checks, and production Vite build as independent jobs.
- Keeps the overall release gate strict: it fails unless all three jobs succeed.
- Standardizes each job on `.nvmrc` and npm 11 before dependency installation.
- Retains build output and diagnostic artifacts for review.

This changes CI orchestration and diagnostics only. It does not alter the CALLORIA runtime, gameplay, database, Supabase configuration, environment variables or Vercel settings.

## Files

See `INSTALL-GUI-v8.20.5.md` for exact replacement and addition paths.
