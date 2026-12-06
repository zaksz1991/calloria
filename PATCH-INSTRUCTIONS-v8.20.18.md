# CALLORIA v8.20.18 — Exact source changes

This patch is based on the diagnostic run's source commit `8406dee`. It is a test-runner compatibility fix only. It does not change any browser runtime engine, Vite plugin, HTML page, database migration or production asset.

## 1. Add the two included files

Copy these files into the repository at the exact paths shown:

- `tests/helpers/calloria-public-umd-loader-v82018.mjs`
- `tests/calloria-public-umd-loader-v82018.test.mjs`

The helper's allowlist explicitly includes the classic UMD modules used by the failing tests, including `performance-career-engine.js`. It deliberately does not convert every `public/*.js` file to CommonJS.

## 2. Update `package.json`

Find the existing `scripts.test` value:

```json
"test": "node --test tests/*.test.mjs tests/commitment-engine-v69.test.cjs"
```

Replace it with:

```json
"test": "node --import tests/helpers/calloria-public-umd-loader-v82018.mjs --test --test-concurrency=1 tests/*.test.mjs tests/commitment-engine-v69.test.cjs"
```

Keep all other scripts, dependencies, version pins and install approvals unchanged.

## 3. Update `tools/calloria-build-preflight.mjs`

Find:

```js
const EXPECTED_TEST = 'node --test tests/*.test.mjs tests/commitment-engine-v69.test.cjs';
```

Replace it with:

```js
const EXPECTED_TEST = 'node --import tests/helpers/calloria-public-umd-loader-v82018.mjs --test --test-concurrency=1 tests/*.test.mjs tests/commitment-engine-v69.test.cjs';
```

In the required-files array near the bottom of the file, add this entry immediately after `tools/calloria-node-test-diagnostic-v8172.mjs`:

```js
  'tests/helpers/calloria-public-umd-loader-v82018.mjs',
```

This keeps the install/build preflight synchronized with the exact test command and ensures the loader cannot silently be omitted.

## 4. Update `tools/calloria-node-test-diagnostic-v8172.mjs`

After:

```js
const testsRoot = path.join(root, 'tests');
```

add:

```js
const umdTestLoader = path.join(testsRoot, 'helpers', 'calloria-public-umd-loader-v82018.mjs');
```

After:

```js
const missingRequired = [];
```

add:

```js
if (!fs.existsSync(umdTestLoader)) missingRequired.push(path.posix.join('tests', 'helpers', 'calloria-public-umd-loader-v82018.mjs'));
```

Replace the aggregate argument declaration:

```js
const aggregateArgs = ['--test', `--test-concurrency=${SERIAL_CONCURRENCY}`, ...testFiles];
```

with:

```js
const aggregateArgs = ['--import', umdTestLoader, '--test', `--test-concurrency=${SERIAL_CONCURRENCY}`, ...testFiles];
```

For per-file isolation, replace:

```js
const isolatedRun = runNodeTest(['--test', '--test-reporter=spec', absolute], isolationTimeout);
```

with:

```js
const isolatedRun = runNodeTest(['--import', umdTestLoader, '--test', '--test-reporter=spec', absolute], isolationTimeout);
```

Both the aggregate run and the isolated file runs must use the same loader; otherwise the diagnostic report would continue to show false failures for UMD-dependent tests.

## 5. Update `tests/package-manifest.test.mjs`

In the test that inspects the npm test command, replace:

```js
assert.deepEqual(parts.slice(0, 2), ['node', '--test']);
```

with:

```js
assert.deepEqual(parts.slice(0, 5), [
  'node', '--import', 'tests/helpers/calloria-public-umd-loader-v82018.mjs', '--test', '--test-concurrency=1'
]);
```

Keep the existing assertions that both `tests/*.test.mjs` and `tests/commitment-engine-v69.test.cjs` remain in the command.

## 6. Refresh the stale npm preflight fixture test

Replace `tests/npm-install-policy-v703.test.mjs` with the included file at the same path. The old fixture predates the current integration audit, workflow diagnostic artifact contract, and current npm test command; it was independently failing because its synthetic repository omitted current required files and used an outdated success-message assertion.

The replacement keeps the original seven positive/negative npm policy tests. It updates only the test fixture to model the current manifest, Node 22 pin, diagnostic workflow upload contract and required source-tree sentinels. It does not change the production preflight.

## 7. Review before committing

The intended changed-file set is:

- Add `tests/helpers/calloria-public-umd-loader-v82018.mjs`.
- Add `tests/calloria-public-umd-loader-v82018.test.mjs`.
- Replace `tests/npm-install-policy-v703.test.mjs` with the included current-contract fixture.
- Make the four exact line-level edits in `package.json`, `tools/calloria-build-preflight.mjs`, `tools/calloria-node-test-diagnostic-v8172.mjs` and `tests/package-manifest.test.mjs`.

Do not delete, skip, rename or weaken any regression tests. Do not add a Vite plugin or change the browser source files.

Suggested commit summary: `CALLORIA v8.20.18 — correct Node test loading for classic UMD engines`

## Verification boundary

The new loader's synthetic Node 22 tests are locally verified. The changed preflight/diagnostic wiring must still run on the complete repository. The uploaded archive shows other test-contract failures beyond the UMD issue; this patch is not a claim that the entire 370-file suite will pass.
