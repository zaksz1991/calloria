CALLORIA test-only UMD compatibility batch

Files in this archive:
- tools/calloria-umd-test-loader.cjs (new test preload)
- .github/workflows/calloria-production-gate.yml (complete replacement)

Purpose:
The package is type=module, while several legacy browser UMD files under
public/ and tests/fixtures/ are loaded by older tests using createRequire().
Node 22 treats .js within a type=module package as ESM, so those UMD files do
not populate module.exports and tests see empty objects. This preload compiles
only files in public/ and tests/fixtures/ as CommonJS during this one CI test
step. It does not change application files or Vite production runtime.

Installation:
Extract at the existing CALLORIA repository root, keeping folder structure.
Add tools/calloria-umd-test-loader.cjs and replace
.github/workflows/calloria-production-gate.yml. Do not replace package.json.

Verification boundary:
The workflow uses NODE_OPTIONS only on the regression diagnostics step. The
preload's CommonJS interception was tested with Node's built-in test runner on
synthetic UMD fixtures. The full CALLORIA test suite has not been rerun here.
