# CALLORIA v8.20.14 — Verification

## Local package checks

- Node test suite: run against `tests/calloria-production-http-smoke-v82014.test.mjs`.
- JavaScript syntax: checked for the smoke runner and test module.
- Workflow YAML: structurally reviewed against the repository's Node 22 Actions conventions.
- Installation scope: additive only; no existing project file is replaced.
- ZIP archive: integrity checked after packaging.

## What the test suite covers

- Exactly 20 configured HTML routes and duplicate-route rejection.
- Source/deployed release manifest validation and exact visible homepage label synchronization.
- `CERTIFIED` state requires an attached certification evidence record; this release manifest remains `PRE-CERTIFICATION`.
- HTTPS/base-origin validation and unsafe URL rejection.
- Same-origin asset discovery from HTML, CSS and JavaScript chunks.
- Content-type enforcement to detect SPA/HTML fallback responses for static assets.
- Five-model staff diagnostics and runtime transform requirements.
- Source manifest / deployment diagnostics consistency.
- GLB v2 header, length, manifest byte count and SHA-256 verification.
- Transient HTTP retry classification.
- Full mocked 20-page smoke run, all discovered resource fetches, diagnostics checks and five GLB file-integrity checks.
- Fail-closed behavior for a missing deployed page.

## Not established by local tests

- Live production or Vercel preview endpoint availability.
- The current deployment's actual 20-page HTTP status, diagnostics endpoints or GLB SHA-256 results.
- In-browser WebGL rendering, staff model placement, model animation quality or real-device gameplay.
- The full repository test suite or Vite build.
- Supabase security, legal compliance or commercial release certification.

The GitHub Actions workflow must be run against the current Vercel deployment to produce those HTTP delivery results. A passing workflow remains a delivery check, not proof of visual/device acceptance.
