# GUI installation — v8.17.3

This is a two-file cumulative overlay. Do not replace the repository or `vite.config.js`.

## 1. Replace the preflight file

1. Open the GitHub repository `zaksz1991/calloria`.
2. Open `tools/calloria-build-preflight.mjs` on branch `main`.
3. Choose the edit control.
4. Replace the entire file contents with the package file at the same path.
5. Commit the change to `main`.

## 2. Add the regression test

1. Open the `tests` folder in GitHub.
2. Choose **Add file → Create new file**.
3. Set the path to `tests/calloria-v8173-test-contract.test.mjs`.
4. Paste the complete contents of the package file at that path.
5. Commit to `main`.

## 3. What happens after the commit

The existing `npm test` glob (`tests/*.test.mjs`) automatically includes the new regression test. On install/prebuild, the updated preflight checks:

- The package's test script still matches the exact file set expected by the v8.17.2 diagnostic runner.
- The diagnostic runner exists.
- Both production workflows invoke that runner.
- Both workflows upload the diagnostic folder with an `always()` step.

Any mismatch fails preflight. This is intentional; it prevents the CI test command and diagnostic discovery from silently drifting apart.

## Preserve these files

Do not replace `package.json`, `.github/workflows/*`, `tools/calloria-node-test-diagnostic-v8172.mjs`, `vite.config.js`, application source, assets, migrations, Supabase functions, environment variables, or GLB/GLTF files.
