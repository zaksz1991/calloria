# GUI installation — v8.17.3 preflight-only fix

1. Open the CALLORIA repository on GitHub.
2. Open `tools/calloria-build-preflight.mjs` on branch `main`.
3. Select the pencil/Edit button.
4. Open the supplied replacement file `tools/calloria-build-preflight.mjs` and copy its entire contents.
5. Replace the entire GitHub file contents with the supplied file.
6. Commit directly to `main` with message: `fix: enforce v8.17.3 CI diagnostic contract`.
7. Confirm that `tests/calloria-v8173-test-contract.test.mjs` remains in `tests/`. It is already present in the current public `main`; do not add a duplicate.

No other file should be changed for this correction.

After the commit, the workflows should run automatically. Check the v8.17.3 contract test inside the full Node suite first, then verify the `npm run check` and `npm run build` stages. A green isolated test does not prove those later stages pass.
