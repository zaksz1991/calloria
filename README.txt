CALLORIA v8.20.21 — Regression Harness / Contract Batch 2

Repository: zaksz1991/calloria
Source baseline: public commit b59e83a (diagnostic run based on this deployed tree)
Destination: existing repository root; preserve the included tests/ paths.

COMPLETE REPLACEMENT TEST FILES
- tests/calloria-glb-staff-runtime.test.mjs
- tests/calloria-in-world-workstation.test.mjs
- tests/calloria-glb-workstation-coverage.test.mjs
- tests/calloria-live-queue-v659.test.mjs
- tests/calloria-mobile-responsive-repair-v6-10.test.mjs
- tests/voice-telephony-contract.test.mjs

SCOPE
- Rebuild the staff-GLB fixture from the current plugin's exported anchor constants. The old fixture did not contain the current standing-static-model branch and failed the plugin's strict pre-transform guard.
- Rebuild the workstation avatar fixture from the four exported v2.5 transform anchors. The old fixture represented the earlier avatar implementation and was correctly rejected by the current guard.
- Match the office coverage test to the current V2.9 marker and emitted station plan, not an obsolete `officeAssetPlan` token.
- Keep historical v6.58/v6.59 continuity assertions in CHANGELOG.md. The release README is a v8.20.20 overlay and intentionally does not serve as a cumulative historical index.
- Assert current visual-viewport / assessment-dock clearance behavior instead of obsolete scrollIntoView behavior.
- Keep voice-console Vite entry, build hook and Edge Function checks without contradicting the protected exact package `check` command.

VALIDATION BOUNDARY
All six replacement test files pass `node --check` syntax validation. The complete CALLORIA test suite was not run because this workspace contains the diagnostic archive and not the complete repository checkout plus installed dependencies. These replacements are source-contract updates; they do not skip tests or change runtime application code.

INSTALL
Extract at the CALLORIA repository root and replace only the matching files under tests/. Do not change package.json, application source, Supabase files, dependencies or Vercel settings for this batch. Commit to main, then rerun the full production workflow.
