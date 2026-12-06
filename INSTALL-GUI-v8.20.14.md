# CALLORIA v8.20.14 — Production HTTP Smoke

## Package type

Additive source overlay for the existing `zaksz1991/calloria` repository. It is not a complete application replacement. It adds an independent GitHub Actions workflow, a Node built-in smoke runner, its regression tests and operator documentation. It adds seven files and replaces none.

## Files to add

- `.github/workflows/calloria-production-http-smoke.yml`
- `tools/calloria-production-http-smoke-v82014.mjs`
- `tests/calloria-production-http-smoke-v82014.test.mjs`
- `docs/PRODUCTION-HTTP-SMOKE.md`
- `public/calloria-release.json`
- `INSTALL-GUI-v8.20.14.md`
- `VERIFICATION-v8.20.14.md`

No existing file is replaced. No `package.json`, Vite, Supabase, database, secret or Vercel setting is changed.

## Install using GitHub Desktop and File Explorer

1. Back up the existing CALLORIA working folder.
2. Extract this ZIP.
3. Open the existing CALLORIA repository in GitHub Desktop and choose **Repository → Show in Explorer**.
4. Merge the archive's `.github`, `tools`, `tests`, `docs` and `public` folders into the repository root. Add the two root-level Markdown files.
5. Confirm that all seven files above are present at the exact paths.
6. Review the changed-file list. The review should show seven added files plus the single `index.html` release-label edit. Do not delete `.git`, `public/assets`, environment files or any existing application files.
7. Commit with: `CALLORIA v8.20.14 — add production HTTP and GLB integrity smoke`.
8. Push to `main`.

## Run the check

1. Open the repository's **Actions** tab.
2. Select **CALLORIA production HTTP smoke**.
3. Select **Run workflow**.
4. Keep `https://calloria.vercel.app` as the target, or enter an HTTPS Vercel preview URL.
5. Inspect the run summary and logs. A pass requires all 20 HTML routes, local resources, diagnostics, both GLB runtime transforms and all five SHA-256-verified staff models.

A daily scheduled run is also enabled. No secrets or additional npm packages are required.

## Homepage version-label synchronization

The release manifest is the source of truth for the visible version label. The existing `index.html` must display the exact `releaseLabel` from `public/calloria-release.json`. For the baseline manifest included in this package, use GitHub's file editor or a plain-text editor to replace the existing `CALLORIA · RELEASE v8.19.5` label with `CALLORIA · RELEASE v8.20.10` before committing. The subsequent smoke run will fail if the source manifest, deployed manifest and visible label do not match. The certification state intentionally remains `PRE-CERTIFICATION`.
