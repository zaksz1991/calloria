# Installation — CALLORIA v8.20.15 GLB Asset Workflow Safety

**Target repository:** `zaksz1991/calloria`  
**Branch:** `main`  
**Scope:** One workflow replacement and four additions. No runtime or asset binary replacements.

## Files to replace/add

Replace:
- `.github/workflows/calloria-glb-asset-optimization.yml`

Add:
- `tests/calloria-glb-optimization-workflow-safety-v82015.test.mjs`
- `tests/fixtures/vite-config-current-baseline-v82015.txt`
- `tests/fixtures/glb-asset-registry-current-baseline-v82015.txt`
- `docs/GLB-ASSET-OPTIMIZATION-POLICY-v8.20.15.md`
- `CHANGELOG-ENTRY-v8.20.15.md`

## Install with File Explorer / GitHub Desktop

1. Back up the current local CALLORIA repository folder.
2. Extract this archive.
3. Open the existing CALLORIA repository in GitHub Desktop and choose **Repository → Show in Explorer**.
4. Merge the archive folders into the existing repository root. Replace only the workflow at the exact path above; add the five new files at their listed paths.
5. Preserve `.git`, all existing source files, `public/assets/`, Supabase files, environment files and Vercel configuration.
6. Review the changed-file list. It should contain six paths: one replacement and five additions.
7. Commit to `main` with: `CALLORIA v8.20.15 — make GLB optimization opt-in and artifact-only`.
8. Push the commit. Because the changed workflow path is one of its own path filters, the GLB audit workflow should run on this push. That run is audit-only; it does not install the optimizer or write to the repository.

## Workflow behaviour

- Normal matching pushes run `tools/glb-audit.mjs` only.
- Manual workflow dispatch defaults `optimize_assets` to **false**.
- To generate optimized candidates, manually dispatch the workflow and explicitly set `optimize_assets` to **true**.
- Candidate models and reports are uploaded as an Actions artifact. They are written under `artifacts/`, not `public/`, and are not committed or deployed.
- The original files under `public/assets/models/` are never modified by this workflow.

## No additional integration needed

- No `package.json` change is required: the repository's `npm test` glob automatically discovers the new `.test.mjs` file.
- No new dependency is added to the application. The existing workflow's pinned glTF Transform CLI is installed only during an explicitly opted-in candidate run.
- No Vite plugin, runtime registry, GLB binary, database migration, secret or environment variable is changed.

## Acceptance checks after push

1. Open **GitHub → Actions → CALLORIA GLB asset audit and optimization**.
2. Confirm the push-triggered run contains only the source audit and artifact upload; no optimizer installation or commit/push step should run.
3. Confirm the run produces `calloria-glb-audit-<run id>` with `glb-source-audit.json`.
4. Verify the branch has no bot commit adding `public/assets/models-optimized`.
5. Do not enable optimized runtime loading until a separate release registers and tests the optimized-runtime plugin and confirms original-file fallback on desktop and mobile.
