# v8.17.3 Final CI Contract Guard

A cumulative targeted overlay for `zaksz1991/calloria`.

## Files

- `tools/calloria-build-preflight.mjs` — complete replacement. Adds cross-file enforcement for the exact `npm test` command and both diagnostic GitHub Actions workflows.
- `tests/calloria-v8173-test-contract.test.mjs` — new Node regression test. It creates isolated temporary repository fixtures and tests positive and negative contract cases.

## Does not include

This is not a full repository export and does not include the app source, `vite.config.js`, workflow files, dependencies, Supabase configuration or model assets. Those existing files are preserved and validated by the updated preflight.

## Verification boundary

The five new fixture tests and JavaScript syntax checks pass under Node 22.16.0. The complete repository test suite and Vite build have not been run in this environment.
