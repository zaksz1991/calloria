# CALLORIA v8.20.8 — Install Preflight Contract Repair

## Diagnosis from the supplied Vercel log

The deployment failed during `npm install` because npm executed the repository's `preinstall` script. The preflight exited before dependency installation completed. It reported seven package-manifest contract violations:

- Three verification scripts had incorrect/missing exact values.
- Three workforce verification scripts were missing.
- `verify:navigation` was missing.

This is a package manifest failure, not an application runtime or Vite compilation failure. The supplied log does not reach Vite build.

## Files to replace

Replace exactly these two existing files:

- `package.json`
- `tests/package-manifest.test.mjs`

Do not replace the repository, Vite configuration, workflows, lockfile, source files, database migrations, assets or environment variables for this repair.

## GUI installation

1. Download and extract `CALLORIA-v8.20.8-Install-Preflight-Contract.zip`.
2. Open the existing CALLORIA working copy in GitHub Desktop.
3. Choose **Repository → Show in Explorer**.
4. Copy the extracted `package.json` into the repository root and replace the existing file.
5. Copy the extracted `tests/package-manifest.test.mjs` into the existing `tests` folder and replace the existing file.
6. Return to GitHub Desktop and inspect the diff. It should show exactly two modified files.
7. Commit with: `CALLORIA v8.20.8 — restore npm preinstall verification scripts`.
8. Push the commit to `main`. Vercel should start a new deployment.

## Expected preinstall outcome

The package manifest now restores the exact script names and commands required by `tools/calloria-build-preflight.mjs`:

- `verify:build-manifest`
- `verify:build-artifacts`
- `verify:integration`
- `verify:workforce-backup`
- `verify:workforce-cloud-remediation`
- `verify:workforce-cloud-recovery-progress`
- `verify:navigation`

It preserves the existing `preinstall`, `prebuild`, `build`, `postbuild`, `check`, `test`, `dev` and `preview` commands, the Node 22 engine, pinned dependencies and esbuild install approval.

## Validation boundary

This package was validated with the updated package-manifest test and static JSON/script-contract checks. It was not installed into the complete repository; the actual preinstall preflight, full Node test suite, Vite production build, Vercel deployment and browser/mobile acceptance must be confirmed by the next deployment run.
