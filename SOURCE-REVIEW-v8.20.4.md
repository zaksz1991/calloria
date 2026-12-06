# CALLORIA v8.20.4 — Source Review

## Baseline inspected

Public CALLORIA main at commit `3113e54` (v8.20.1) declared the test script as `node --test tests/*.test.mjs tests/commitment-engine-v69.test.cjs`. The v8.20.3 package supplies the serial diagnostic runner and independent production build/source-check jobs.

## Source change

`tools/calloria-node-test-diagnostic-v8172.mjs` now appends actionable diagnostic excerpts to the GitHub Actions job summary:

- failing per-file records contribute their redacted failure excerpts;
- aggregate-only failures contribute the aggregate run excerpt;
- excerpt size is bounded to 12,000 characters in total and 2,400 characters per failed file;
- all excerpts pass through the existing environment-secret and credential-pattern redaction function;
- full diagnostic logs and the JSON report remain available as uploaded artifacts.

The runner still exits non-zero when the aggregate suite fails. The change does not mark failures as passed, skip tests or alter application behavior.

## Regression coverage

- Existing serial diagnostic runner tests remain in the package.
- New end-to-end fixture test causes a controlled assertion failure and checks that the GitHub summary contains the failing file and assertion detail.
- The fixture injects a synthetic credential-like string and verifies that the public summary contains `[REDACTED]` rather than the original value.
- The test checks the summary excerpt remains below the configured size ceiling.

## Source availability limitation

The complete current repository checkout is not present in this package workspace. Only the focused CI overlay can be tested locally here. The full repository suite, production build, real GitHub Actions execution and Vercel deployment are not claimed as passed.
