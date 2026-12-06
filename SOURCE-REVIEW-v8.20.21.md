# CALLORIA v8.20.21 — Source Review

## Reviewed changes

- Root `package.json` now carries an ordered syntax-check matrix for 16 legacy browser/workforce modules.
- `tools/calloria-build-preflight.mjs` enforces that exact matrix plus strict npm lifecycle-script policy and Vercel install/build/output settings.
- `tests/helpers/calloria-preflight-fixture-v82021.mjs` builds synthetic project fixtures from the preflight's declared required scripts/files rather than a stale, incomplete manifest.
- Preflight and npm-policy tests cover accepted and rejected states without omitting real checks.
- Commitment/promise UI tests assert dependency ordering, not invalid adjacency assumptions.
- Assessment release-label test accepts the current semantic version pattern rather than pinning an obsolete patch number.
- Third-person test verifies the serial diagnostic runner contract.
- Diagnostic summary includes both the current serial-suite label and a backward-compatible aggregate-suite label.

## Safety / scope

- No browser runtime, HTML page, CSS, 3D asset, database migration, Supabase function, secret, or external runtime dependency is changed.
- No test suite or assertion is skipped.
- The stricter preflight checks reject a missing `strict-allow-scripts=true` policy, an `ignore-scripts=true` override, or incorrect Vercel commands/output directory.

## Baseline limitation

This overlay extends the available v8.20.20 cumulative package and the previously supplied `8406dee` diagnostics. A fresh full test run is still required because those diagnostics predate v8.20.18–v8.20.20 integration.
