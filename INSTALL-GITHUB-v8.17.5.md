# GUI installation — v8.17.5

## Scope

This is a two-file cumulative overlay. It does not replace the repository or modify application modules.

### Replace one existing file

`tools/calloria-node-test-diagnostic-v8172.mjs`

Use the same filename. Both production workflows already call this exact path, so no workflow YAML change is needed.

### Add one regression test

`tests/calloria-v8175-summary-evidence.test.mjs`

The v8.17.4 public-summary regression test is already present on the repository's main branch; do not add a duplicate of it.

## GitHub web installation

1. Open the repository: https://github.com/zaksz1991/calloria
2. Navigate to `tools/calloria-node-test-diagnostic-v8172.mjs`.
3. Select the pencil/Edit control.
4. Replace the complete file contents with the `tools/calloria-node-test-diagnostic-v8172.mjs` file from this package.
5. Select **Commit changes** on branch `main` (or the project's normal protected-branch process).
6. Navigate to the `tests` directory.
7. Add `calloria-v8175-summary-evidence.test.mjs` using the package file.
8. Commit the new test to the same branch.

The workflows are triggered by pushes to `main`. Their existing `node tools/calloria-node-test-diagnostic-v8172.mjs` step will therefore execute the replacement runner on the next push after both files are present.

## What should appear in GitHub Actions

Open the new production build and regression gate runs. In each failed test step, the **Summary** should now include:

- the failing test filename;
- the last bounded lines of its failure output;
- the failing test title and assertion message, when emitted by Node's spec reporter;
- redacted secrets rather than secret values.

If the aggregate suite fails but every test file passes by itself, the summary will identify that as an aggregate-only failure and show the aggregate output excerpt.

The diagnostic artifact still contains complete redacted logs. A failed aggregate test suite still fails the workflow; this change does not allow a production build to pass.
