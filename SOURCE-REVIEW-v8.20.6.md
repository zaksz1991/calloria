# Source Review — v8.20.6

Changed file:

- `tests/package-manifest.test.mjs` — replaces stale expectations for `scripts.check`, `scripts.test`, and `engines.node`; verifies `.nvmrc` major consistency and the currently pinned runtime toolchain.

The application runtime and the production workflow files are intentionally unchanged. This patch does not suppress, skip, relax, or mark any test as expected-to-fail.
