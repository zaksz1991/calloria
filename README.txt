CALLORIA v8.20.21 — Regression Harness / Contract Batch 1

TARGET
  Existing repository: zaksz1991/calloria
  Source baseline inspected: commit 4aaa7c5
  Folder destination: repository-root/tests/

CONTENTS
  Ten complete replacement test files, all under tests/:
  - calloria-ci-serial-test-gate-v8202.test.mjs
  - calloria-node-test-diagnostic-v8172.test.mjs
  - calloria-public-ci-failure-evidence-v8204.test.mjs
  - calloria-v8173-test-contract.test.mjs
  - calloria-v8174-public-diagnostic-summary.test.mjs
  - calloria-v8175-summary-evidence.test.mjs
  - calloria-v892-cloud-health-package-contract.test.mjs
  - web-chat-contract.test.mjs
  - workforce-cloud-plugin-v851-link.test.mjs
  - workforce-trend-cloud-health-v806.test.mjs

SCOPE
  1. Diagnostic fixture projects now create the required UMD loader path. The fixture loader is deliberately an empty ESM preload because those temporary fixtures contain only plain ESM/CJS tests; the actual production loader is not replaced.
  2. Diagnostic-summary tests now check the summary heading emitted by the current runner while retaining failure evidence, aggregate-failure and redaction assertions.
  3. The v8.17.3 preflight fixture now mirrors the current Node 22, npm, Vercel, UMD-loader and 19-part check contract.
  4. The v8.9.2 package contract tests the exact current 19-part check command rather than the obsolete three-command version.
  5. The web-chat build test accepts the current multiline Vite chunk naming callback without weakening the required widget name or output path.
  6. Workforce cloud-plugin tests distinguish the plugin bundle version (8.8.0) from the health engine version (8.6.0). The health-check function remains explicitly tested for read-only, organisation-scoped database access.

INSTALL
  Extract this ZIP at the existing CALLORIA repository root and allow the files under tests/ to replace their matching files. No application source, package.json, lockfile, Vercel setting, Supabase migration, secret or environment variable is changed by this batch.

VALIDATION BOUNDARY
  - JavaScript syntax check: PASS for all 10 replacement test files.
  - Full CALLORIA test execution: NOT RUN. The uploaded diagnostic archive contains test logs and summary data, not the full source tree and production UMD loader, so these replacement tests have not been run in the complete repository.
  - This batch addresses a focused set of diagnosed harness/contract failures. It does not claim to resolve all 51 isolated failing test files or the 82 aggregate failing test cases.
  - Keep the production test gate enabled. Do not skip or exclude failing test files to obtain a green result.
