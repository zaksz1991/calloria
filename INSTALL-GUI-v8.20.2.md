# CALLORIA v8.20.2 — GUI installation

## Package type

Focused CI source overlay. Not a complete application replacement.

## Files to replace/add

| Repository path | Action |
|---|---|
| `tools/calloria-node-test-diagnostic-v8172.mjs` | Replace |
| `tests/calloria-ci-serial-test-gate-v8202.test.mjs` | Add |
| `docs/CHANGELOG-v8.20.2.md` | Add |
| `README.md` | Add / update release notes |
| `SOURCE-REVIEW-v8.20.2.md` | Add |
| `VERIFICATION-v8.20.2.md` | Add |

## Install with File Explorer

1. Back up the existing CALLORIA folder.
2. Extract this ZIP.
3. Open the existing CALLORIA project folder.
4. Merge the package's `tools`, `tests` and `docs` folders into the project root.
5. Replace only `tools/calloria-node-test-diagnostic-v8172.mjs` and add the new test/documentation files shown above.
6. Keep `.git`, `public/assets/`, all GLB files, Vite configuration, package files, application source, `.env` files and Supabase configuration unchanged.
7. Review the changed-file list before committing.
8. Commit with: `CALLORIA v8.20.2 — serialize CI test gate and improve diagnostics`.
9. Push through the existing workflow. Check both **CALLORIA production build** and **CALLORIA production regression gate**.

## Expected CI evidence

Each workflow already runs the retained diagnostic script path and uploads `calloria-test-diagnostics/` using an `always()` artifact step. The updated runner creates:

- `summary.md`
- `summary.json`
- `aggregate-test-run.log`
- Per-file logs if the serial aggregate fails.

A failed serial aggregate remains a failed CI step. Do not bypass the regression gate or mark the build successful manually.

## No external changes

No npm dependency installation change, Vite registration, environment variable, Supabase migration, Edge Function deployment, model upload or Vercel setting change is required.
