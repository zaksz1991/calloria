# Install CALLORIA v8.20.4 — GUI instructions

This is a cumulative CI overlay based on v8.20.3. It already includes the v8.20.2 serial diagnostic runner and the v8.20.3 independent build jobs; do not install those packages separately first.

## Replace these existing files

- `.github/workflows/calloria-production-build.yml`
- `.github/workflows/calloria-production-gate.yml`
- `tools/calloria-node-test-diagnostic-v8172.mjs`

## Add these files

- `tests/calloria-ci-serial-test-gate-v8202.test.mjs`
- `tests/calloria-independent-build-gate-v8203.test.mjs`
- `tests/calloria-public-ci-failure-evidence-v8204.test.mjs`
- `docs/CHANGELOG-v8.20.3.md`
- `docs/CHANGELOG-v8.20.4.md`
- `README.md`
- `INSTALL-GUI-v8.20.3.md`
- `INSTALL-GUI-v8.20.4.md`
- `SOURCE-REVIEW-v8.20.3.md`
- `SOURCE-REVIEW-v8.20.4.md`
- `VERIFICATION-v8.20.3.md`
- `VERIFICATION-v8.20.4.md`
- `TEST-RESULTS-v8.20.3.txt`
- `TEST-RESULTS-v8.20.4.txt`
- `SHA256-SOURCES-v8.20.3.txt`
- `SHA256-SOURCES-v8.20.4.txt`

## Install using File Explorer and GitHub Desktop

1. Back up the existing CALLORIA working folder.
2. Open the existing CALLORIA project in GitHub Desktop and select **Repository → Show in Explorer**.
3. Extract this archive and merge its contents into the existing repository root.
4. Preserve `.git`, `.env` files, `public/assets/`, all GLB models and all unlisted project files.
5. Replace only the three files in the replacement list. Add the files in the addition list. Do not delete older source files.
6. Review the changed-file list. It should show three replacements and the listed additions.
7. Commit with: `CALLORIA v8.20.4 — expose redacted CI failure evidence`.
8. Push after reviewing the changes.

## What the next Actions run should show

Open the `node-tests` job's **Summary**. If the aggregate suite fails, it will now include a `Failure evidence (redacted excerpts)` section identifying failing test files and showing bounded assertion details. When the failure occurs only in the combined run, the summary shows the aggregate-only excerpt. Full logs remain attached as artifacts.

The release gate remains red until tests, source checks and production build all pass. This release adds no npm dependency, environment variable, Supabase migration or Vercel setting.
