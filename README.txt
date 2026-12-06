CALLORIA V8.12.3 REGRESSION FIXES — COMPLETE REPLACEMENT FILES

Extract this ZIP into the CALLORIA project root, preserving the included paths.
Replace these four complete files:

  package.json
  tests/calloria-v810-recovery-handover-integration.test.mjs
  tests/calloria-v811-recovery-handover-verification-integration.test.mjs
  tests/calloria-v812-recovery-handover-comparison-integration.test.mjs

What is corrected:
- The three V8.10–V8.12 integration tests now accept the required check-script
  prefix followed by the 16 Node syntax checks. The build preflight continues
  to validate the complete 19-command check sequence.
- The V8.9 portability verification script references the existing
  tests/workforce-trend-cloud-recovery-portability-v809.test.mjs file.

Node 22, pinned dependencies, prebuild, build and postbuild contracts are kept.
Do not replace any other files as part of this correction.
