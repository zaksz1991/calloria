# CALLORIA v8.20.14 — Source Review

## Repository contracts reviewed

- `vite.config.js`: 20 HTML entry pages plus the embeddable chat widget.
- `vercel.json`: clean URLs enabled; production routes are checked without `.html` suffixes.
- `build/calloria-cc0-staff-glb-bundle-plugin.mjs`: emits `assets/models/calloria-cc0-staff-manifest.json`, five first-party model outputs, and the `calloria-staff-glb-diagnostics.html` / `.json` reports.
- `index.html`: current source carries a visible release label.
- `README.md`: current root heading declares source baseline v8.20.10.

## Confirmed release identity mismatch at review time

The public production homepage renders `CALLORIA · RELEASE v8.19.5`, while the current repository README identifies source baseline v8.20.10. The two public views therefore do not identify the same release. This package introduces `public/calloria-release.json` as a source-of-truth marker, instructs the homepage label to be updated to v8.20.10, and adds an HTTP gate that fails until the source manifest, deployed manifest and rendered homepage label agree.

## Added files

- `.github/workflows/calloria-production-http-smoke.yml`
- `tools/calloria-production-http-smoke-v82014.mjs`
- `tests/calloria-production-http-smoke-v82014.test.mjs`
- `docs/PRODUCTION-HTTP-SMOKE.md`
- `public/calloria-release.json`
- `INSTALL-GUI-v8.20.14.md`
- `VERIFICATION-v8.20.14.md`
- `TEST-RESULTS-v8.20.14.txt`
- `SOURCE-REVIEW-v8.20.14.md`

The zip contains nine files: five application/CI additions and four package evidence/instruction records. The installation guide asks the repository to receive the five application/CI additions plus `INSTALL-GUI-v8.20.14.md` and `VERIFICATION-v8.20.14.md`; `TEST-RESULTS-v8.20.14.txt` and this source review are supporting package records. The separate homepage text edit is performed on the existing `index.html` and is specified exactly in the installation guide.

## Non-changes

No production runtime module, Vite plugin, package manifest, dependency, database, Supabase policy, Edge Function or secret is changed.
