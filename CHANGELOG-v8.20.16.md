# CALLORIA v8.20.16 — Release Candidate Integration

## Purpose
Consolidate previously prepared commercial-readiness work into one installation and close source/deployment identity drift.

## Included
- Customer-facing product README and explicit simulation/provider boundaries.
- Commercial release operations guide.
- Reconciled office asset gap report, CC0 provenance, structured asset register and asset acceptance checklist.
- Production HTTP smoke workflow for all 20 configured HTML routes, discovered same-origin assets, release identity, staff diagnostics, manifest consistency and five bundled staff GLB binaries.
- GLB optimization workflow made read-only on normal pushes; optimization is manual opt-in and review-artifact only.
- One-line homepage release identity correction to match the source manifest `v8.20.10`.

## Preserved
- Existing game runtime, 3D world source, Supabase functions/migrations, Vercel project settings, secrets and GLB binaries.
- Existing package scripts and dependency versions. New `.test.mjs` files are discovered by the existing `tests/*.test.mjs` test glob.

## Certification status
PRE-CERTIFICATION. A successful local package test does not establish successful full repository CI, Vercel deployment, real-device visual acceptance, privacy/legal approval or commercial certification.
