# CALLORIA v8.20.9 — GUI installation

## Exact source change

This patch is based on the source state shown in the Vercel log for commit `757e5b3`, where:
- install preflight passes;
- navigation integrity audit passes;
- v8 integration audit reports exactly two missing package script contracts.

Replace exactly these two files in the existing CALLORIA project:

1. `package.json`
2. `tests/package-manifest.test.mjs`

Do not replace the whole repository and do not install earlier v8.20.6–v8.20.8 repairs again if they are already present.

## Windows GUI steps

1. Extract this ZIP.
2. Open the existing CALLORIA project folder in File Explorer.
3. Copy the ZIP's `package.json` to the project root and replace the existing file.
4. Copy the ZIP's `tests/package-manifest.test.mjs` into the existing `tests` folder and replace that file.
5. Review the two changed files in GitHub Desktop.
6. Commit with: `CALLORIA v8.20.9 — restore workforce audit scripts`.
7. Push to `main` and let the existing Vercel deployment run.

## Expected next build progression

The two reported integration-audit conditions should now be satisfied:
- `verify:workforce-cloud-history` has the exact v8.5 cloud-history test command;
- `verify:workforce-cloud-health` has the exact v8.6 cloud-health test command.

This does not guarantee later checks will pass. Review the next log from the first new error onward. Do not change unrelated files unless a new diagnostic identifies another defect.
