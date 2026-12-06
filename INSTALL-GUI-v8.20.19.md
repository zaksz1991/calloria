# GUI installation — CALLORIA v8.20.19

**Target:** existing `zaksz1991/calloria` repository, `main` branch.

## Replace these five existing files
1. `package.json`
2. `tools/calloria-build-preflight.mjs`
3. `tools/calloria-node-test-diagnostic-v8172.mjs`
4. `tests/package-manifest.test.mjs`
5. `tests/npm-install-policy-v703.test.mjs`

## Add these two test files
1. `tests/calloria-public-umd-loader-v82018.test.mjs` (carried forward from v8.20.18)
2. `tests/calloria-diagnostic-loader-wiring-v82019.test.mjs`

## Add the loader helper
`tests/helpers/calloria-public-umd-loader-v82018.mjs` (carried forward unchanged from v8.20.18).

The ZIP is arranged at repository-root paths. Extract it, open the existing CALLORIA folder in File Explorer, and merge the package contents into that root. Preserve `.git`, `public/assets`, `.env` files, Supabase configuration, all other source and any uncommitted work. Do not replace the complete repository with this overlay.

Review the changed-file list in GitHub Desktop. The two loader files from v8.20.18 must be present; this package intentionally supplies them again so this consolidated wiring fix does not depend on a separate earlier overlay. Commit with `CALLORIA v8.20.19 — complete UMD diagnostic loader wiring`, then push to `main`.

## Expected effect
- `npm test` loads classic UMD browser engines correctly in Node 22 tests.
- Build preflight enforces the loader file and exact test command.
- GitHub aggregate and per-file diagnostic runs use the same loader.
- The original test assertions remain active; failures outside the identified UMD group remain visible.

## Verification boundary
The package's focused tests validate the synthetic UMD loader, preflight fixture contract, manifest and diagnostic-runner wiring. The full 370+ file application suite and Vercel build are not claimed as passing until the next GitHub Actions run completes.
