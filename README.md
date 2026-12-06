# CALLORIA v8.20.7 — Resilient Manifest Contract

This release supersedes v8.20.6. It replaces the same stale test file, but avoids exact-string comparisons against long npm commands. The contract tests now check required command fragments and ordering, test-runner coverage of both ESM and CommonJS suites, and Node engine compatibility with `.nvmrc`.

The package includes a copy of the current public `package.json` and `.nvmrc` as a local verification fixture. Do not copy those fixture files over the live repository. Only `tests/package-manifest.test.mjs` is an installation target.
