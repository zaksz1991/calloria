# Installation — v8.12.4 CI Runtime Alignment

Target repository: `zaksz1991/calloria`  
Branch: `main`  
Production site: `https://calloria.vercel.app`

## Files to replace/add

Replace these two complete workflow files:

- `.github/workflows/calloria-production-gate.yml`
- `.github/workflows/calloria-production-build.yml`

Add this regression test:

- `tests/ci-runtime-alignment-v8124.test.mjs`

Add the two release notes files:

- `CHANGELOG-v8.12.4.md`
- `INSTALL-GITHUB-v8.12.4.md`
- `VERIFICATION-v8.12.4.md`

## GUI installation

1. Back up the current local repository folder.
2. Open `zaksz1991/calloria` in GitHub Desktop and choose **Repository → Show in Explorer**.
3. Extract this package and copy its contents into the existing repository root, preserving the existing `.git` directory and every unlisted project folder/file.
4. Allow the two workflow files to replace the existing files at the same paths.
5. Add the new test and release-note files.
6. Review the changed-file list. It should contain exactly six changes: two workflow replacements and four additions.
7. Commit with: `CALLORIA v8.12.4 — align CI Node runtime with repository pin`.
8. Push to `main` only after reviewing the changes.

## No environment or database changes

- No Supabase migration.
- No Edge Function changes.
- No new environment variable or secret.
- No Vercel project or domain change.
- No dependency-version change.
- No change to `.nvmrc` or `package.json`.

The workflows now consume the existing `.nvmrc` value (`22.16.0`) and remain aligned with `package.json` (`engines.node: 22.x`) and the install preflight.

## Verification after push

1. Confirm both GitHub Actions workflows start.
2. Confirm setup-node reports Node 22.16.0.
3. Confirm `npm install --no-audit --no-fund` passes the install preflight.
4. Confirm `npm run check` passes.
5. Confirm `npm test` completes and record the full pass/fail totals.
6. Confirm `npm run build` completes and the post-build audit passes.
7. Confirm the regression gate copies the required GLB assets and finds at least 16 `.glb` files in `dist/assets/models`.
8. Confirm Vercel creates a successful production deployment before treating the repair as live.

## Verification boundary

The static regression test in this package can be run locally with Node's test runner and is automatically included by the repository's existing `tests/*.test.mjs` pattern. The full repository test suite, Vite production build, GLB delivery audit, GitHub Actions run and Vercel deployment have not been executed from this workspace. Do not treat this package as a successful CI run or deployed release until the remote checks complete.
