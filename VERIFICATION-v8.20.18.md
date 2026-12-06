# Verification — CALLORIA v8.20.18

## Verified in this preparation environment

- Node runtime: `v22.16.0`.
- New loader syntax check: passed.
- New loader test syntax check: passed.
- Replacement npm preflight fixture syntax check: passed.
- Synthetic classic UMD module loaded by ESM default import: passed.
- Same UMD module loaded by `createRequire()`: passed.
- Allowlisted test fixture UMD module loaded by `createRequire()`: passed.
- Non-allowlisted public JavaScript remains native ESM: passed.
- Focused loader tests: **2 passed, 0 failed**.

## Expected effect based on the uploaded evidence

The diagnostic archive showed 497 assertion failures in 14 UMD-dependent tests plus three import-aborted tests using the same format boundary. This loader is designed to address that repeated failure class without changing browser runtime modules.

## Not verified

- The full 370-file repository test suite was not rerun here because the complete repository source is not present in this workspace.
- The remaining 118 known failed assertions have not been fixed by this patch.
- The updated npm preflight test fixture has been syntax-checked but not run against the user's exact complete repository preflight file in this workspace.
- New GitHub Actions run, Vite production build after integration, Vercel deployment, live HTTP smoke, physical Android/iOS testing, Supabase security review, legal review and commercial acceptance remain outstanding.

This is a focused test-runner repair, not a full-suite pass or commercial certification.
