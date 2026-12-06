# CALLORIA v8.20.17 — GLB Workflow Hardening

## Scope

This is a one-workflow replacement plus one regression test and documentation. It is not a full application replacement.

## Replace/add

Replace:
- `.github/workflows/calloria-glb-asset-optimization.yml`

Add:
- `tests/calloria-glb-workflow-safety-v82017.test.mjs`
- `docs/GLB-WORKFLOW-SAFETY-v8.20.17.md`
- `CHANGELOG-v8.20.17.md`
- `INSTALL-GUI-v8.20.17.md`
- `VERIFICATION-v8.20.17.md`

## GUI installation

1. Download and extract the ZIP.
2. Open the existing CALLORIA project folder using GitHub Desktop → Repository → Show in Explorer.
3. Merge the extracted folders into the repository root.
4. Replace only the named workflow at the exact path. Add the test and documentation files.
5. Do not replace `package.json`, `vite.config.js`, `public/assets/`, the GLB files, Supabase files, environment files or any other project source.
6. Review the changed files. The only workflow replacement should be `.github/workflows/calloria-glb-asset-optimization.yml`.
7. Commit and push the changes through your normal GitHub Desktop process.

## Expected behaviour

- A push to `main` performs a read-only GLB source audit.
- An ordinary push never installs the optimizer, writes optimized files, commits or pushes generated files.
- Manual workflow dispatch defaults `optimize_assets` to `false`.
- A user must deliberately set `optimize_assets` to `true` to create optimized review copies.
- Review copies and reports are uploaded under a GitHub Actions artifact; they are not promoted to `public/` and do not alter the production runtime.
- The workflow has `contents: read` and checkout does not persist a write credential.

## Verification boundary

The included test verifies the workflow's static safety contract. GitHub Actions execution, actual GLB optimization, visual equivalence and mobile performance have not been tested by this package. The package does not register the existing optimized runtime plugin or change production model delivery.
