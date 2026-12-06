# CALLORIA v8.20.16 — Release Candidate Integration

## Purpose
This is a consolidated installation of the customer documentation, reconciled asset records, production HTTP smoke workflow and safe GLB optimization workflow. It supersedes separate installation of the v8.20.11, v8.20.13, v8.20.14 and v8.20.15 packages for the files listed here. It does not replace the complete application.

## Files to replace
- `README.md`
- `ASSET_GAP_REPORT.md`
- `CC0-ASSET-PROVENANCE.md`
- `.github/workflows/calloria-glb-asset-optimization.yml`
- `docs/ASSET-REGISTER.csv`
- `docs/ASSET-RELEASE-CHECKLIST.md`
- `public/calloria-release.json` (same source identity `v8.20.10`, PRE-CERTIFICATION)

## Files to add
- `.github/workflows/calloria-production-http-smoke.yml`
- `tools/calloria-production-http-smoke-v82014.mjs`
- `tests/calloria-production-http-smoke-v82014.test.mjs`
- `tests/calloria-glb-optimization-workflow-safety-v82015.test.mjs`
- `tests/fixtures/glb-asset-registry-current-baseline-v82015.txt`
- `tests/fixtures/vite-config-current-baseline-v82015.txt`
- `docs/PRODUCT-CAPABILITY-BOUNDARIES.md`
- `docs/COMMERCIAL-RELEASE-OPERATIONS.md`
- `docs/PRODUCTION-HTTP-SMOKE.md`
- `docs/GLB-ASSET-OPTIMIZATION-POLICY-v8.20.15.md`
- `CHANGELOG-ENTRY-v8.20.15.md`
- `CHANGELOG-v8.20.16.md`
- `INDEX-RELEASE-LABEL.patch`
- `INSTALL-GUI-v8.20.16.md`
- `VERIFICATION-v8.20.16.md`

## GUI installation
1. Back up the existing CALLORIA working folder.
2. Extract this ZIP.
3. Open the existing `zaksz1991/calloria` repository in GitHub Desktop and choose **Repository → Show in Explorer**.
4. Merge the included folders into the repository root. Replace only the paths in the replacement list and add the paths in the addition list. Keep `.git`, `public/assets/`, all other application files, Supabase configuration, environment files and Vercel settings.
5. In the existing `index.html`, change only the visible release label from `CALLORIA · RELEASE v8.19.5` to `CALLORIA · RELEASE v8.20.10`. The exact one-line edit is documented in `INDEX-RELEASE-LABEL.patch`.
6. Do not change `public/calloria-release.json` to `CERTIFIED`. It intentionally remains `PRE-CERTIFICATION`.
7. Review the changed-file list. Do not delete any unrelated source or migration files.
8. Commit with: `CALLORIA v8.20.16 — consolidate release-candidate evidence and workflow safety`.
9. Push to `main` and allow Vercel to deploy the same commit.

## Acceptance checks after push

### GitHub Actions: GLB optimization safety
- A push-triggered run performs only `tools/glb-audit.mjs` and uploads its audit artifact.
- It does not install the optimizer on a normal push, create optimized files, or write to the repository.
- A manually dispatched run defaults `optimize_assets` to false.
- Only a manual run with explicit true creates review-only candidates under `artifacts/`; originals under `public/assets/models/` remain unchanged.

### GitHub Actions: production HTTP smoke
- Select **CALLORIA production HTTP smoke** and run it against `https://calloria.vercel.app`.
- Require all 20 HTML routes, same-origin JavaScript/CSS/media resources, release manifest, staff diagnostics, five staff GLB binaries, GLB v2 headers, exact byte counts and SHA-256 hashes to pass.
- The scheduled run checks the production deployment daily.

### Existing production pipelines
- The complete Node test suite must pass.
- Source, navigation and recovery integration checks must pass.
- Vite build and post-build artifact audit must pass.
- Confirm the Vercel deployment commit matches the GitHub main commit.

## Important limitations
- The HTTP smoke verifies HTTP delivery and bundle integrity. It does not prove correct visual placement, animation, gameplay usability, mobile touch quality or accessibility with assistive technology.
- GLB optimized candidates are not used by the production registry. Enabling optimized runtime assets requires a separate reviewed integration.
- Legal/privacy drafts remain drafts while `docs/legal/LEGAL-PUBLICATION-BLOCKERS.md` has open items.
- No credentials, secrets, new environment variables, database migrations or external paid dependencies are added.
