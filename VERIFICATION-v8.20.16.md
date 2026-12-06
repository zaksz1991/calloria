# CALLORIA v8.20.16 — Verification Report

## Local package verification

- Focused GLB workflow safety and production HTTP smoke tests: **21 passed, 0 failed**.
- Production HTTP smoke runner JavaScript syntax: passed.
- Both test modules JavaScript syntax: passed.
- Both added GitHub Actions workflow files parsed as YAML: passed.
- Mocked full production smoke: all 20 routes, same-origin assets, release identity, diagnostics, manifest checks and five GLB files passed.
- Negative HTTP smoke fixture: missing route correctly fails closed.
- GLB workflow tests confirm read-only permissions, opt-in optimization, no repository write-back and artifact-only candidates.
- ZIP integrity: verified after packaging.

## Source evidence used

The public repository source reviewed for this package showed:

- `public/calloria-release.json` declares `v8.20.10` and `PRE-CERTIFICATION`.
- The root `index.html` still displays `v8.19.5`; the installation guide and `INDEX-RELEASE-LABEL.patch` correct this one visible label to match the manifest.
- The GLB optimization workflow still had `contents: write`, optimization on a normal push, and manual optimization defaulting to true. The replacement workflow is read-only and requires explicit manual opt-in.
- The existing GitHub Actions workflow list did not include the production HTTP smoke workflow. This package adds it.
- The root asset gap report did not match the newer asset register/provenance records. This package replaces the stale report and provenance with the reconciled records.

## Not run / not claimed

- Full repository `npm test` (only the two included focused suites were run here).
- Full repository `npm run check` or Vite production build.
- GitHub Actions execution after installation.
- Live Vercel HTTP smoke or deployed GLB byte/hash verification.
- Visual rendering, character animation, workstation interaction or real Android/iOS device acceptance.
- Supabase RLS/security review, penetration testing, backup restoration or incident-response drill.
- Legal counsel approval, NDPA compliance certification, DPO determination or publication of final legal notices.

## Release decision

**PRE-CERTIFICATION.** This package consolidates and strengthens release-readiness evidence. It does not grant commercial certification. The source homepage and release manifest must match; then GitHub Actions and Vercel must pass on the same commit, followed by real-device, backend, security/privacy and legal approval.
