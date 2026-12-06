# Source Review — CALLORIA v8.20.7

## Installation target

- `tests/package-manifest.test.mjs` — replaces brittle full-string command assertions with semantic checks for required fragments, order, ESM/CJS test discovery and engine/pin compatibility.

## Verification fixtures (not installation targets)

- `package.json` — public main-branch manifest snapshot used for local regression execution.
- `.nvmrc` — matching Node pin snapshot.

The package does not change `package.json`, `.nvmrc`, workflows, application runtime, dependencies, database schema, secrets or model assets.
