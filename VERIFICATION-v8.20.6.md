# CALLORIA v8.20.6 — Verification

## Verified locally against the live manifest values retrieved from `main`

- Updated package manifest contract test: **5 passed, 0 failed**.
- Node syntax check: passed.
- Updated test expectations match the public `package.json` values:
  - Node engine: `22.x`.
  - `.nvmrc`: `22.16.0`.
  - Test command: `node --test tests/*.test.mjs tests/commitment-engine-v69.test.cjs`.
  - Check command: preflight manifest check followed by navigation and v8 integration audits.
  - Vite: `6.4.5`.
  - Three.js: `0.170.0`.
  - esbuild: `0.25.12` with version-pinned install-script approval.
- ZIP archive integrity: passed.

## Verification boundary

This environment did not run the entire repository's Node test suite because the full repository checkout and dependency tree are not available here. This repair addresses a definite mismatch in one test file; it does not prove that no other test failures remain. The next GitHub Actions run must confirm the complete suite result. The v8.20.5 workflow's source-check and Vite build jobs had already succeeded independently on commit `c7e273c`; this package does not re-run those remote jobs.
