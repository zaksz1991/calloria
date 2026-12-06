# CALLORIA v8.20.5 — CI Release-Gate Consolidation

## Baseline

Prepared against the publicly visible `main` branch at CALLORIA v8.20.1 / commit `3113e54`, checked 6 December 2026. The public workflows at that baseline ran the diagnostics runner before the source check/build in a single sequential job. A failed Node suite therefore prevented later checks from producing independent results.

## Changes

- Consolidates serial aggregate testing, per-file diagnostics and redacted GitHub step-summary evidence.
- Pins Node through `.nvmrc` and standardizes npm 11 in every job of both workflows.
- Separates Node tests, source checks and production build into independent jobs.
- Retains an always-running release summary job that fails unless every required check succeeds.
- Retains strict full-suite assertions; no tests are skipped or downgraded.

## Release boundary

This is a CI repair/diagnostic overlay, not proof that the underlying failing application test has been fixed. The actual full-suite failure must be read from the new job summary on the next Actions execution. Full production build success and Vercel deployment are not claimed by this package.
