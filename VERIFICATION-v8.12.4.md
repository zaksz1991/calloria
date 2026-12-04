# v8.12.4 Verification Record

## Verified in the package workspace

- Static workflow/runtime regression test: **3 passed, 0 failed**.
- Both replacement workflow files select Node through `.nvmrc`.
- The static test confirms the declared runtime contract is Node 22.x and rejects a hard-coded Node 24 workflow selection.
- YAML workflow files were reviewed against the repository's current script and artifact-audit contracts.

## Source evidence used

- `.nvmrc`: `22.16.0`.
- `package.json`: `engines.node` is `22.x`.
- `tools/calloria-build-preflight.mjs`: install mode requires Node major `22` and fails otherwise.
- The previous production regression workflow selected Node `24`, conflicting with the install preflight.

## Not run / not claimed

- Full repository `npm install`.
- Full repository `npm test`.
- Full `npm run check` against the complete source tree.
- Vite production build and post-build artifact audit.
- GLB asset delivery check against the complete `public/assets` tree.
- GitHub Actions execution after merge.
- Vercel production deployment or browser/device acceptance.

The 3 passing assertions verify only the package's CI runtime contract. They do not prove that unrelated full-suite failures have been resolved or that v0.2 operational gameplay is complete.
