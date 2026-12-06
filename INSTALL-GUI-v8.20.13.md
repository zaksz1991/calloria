# CALLORIA v8.20.13 — Asset provenance reconciliation

## Package scope

This is a documentation and regression-contract overlay. It does not add or replace GLB binaries, change 3D runtime behaviour, alter dependencies, change Supabase configuration or modify Vite plugin registration.

## Files to replace

- `ASSET_GAP_REPORT.md`
- `CC0-ASSET-PROVENANCE.md`

## Files to add

- `docs/ASSET-REGISTER.csv`
- `docs/ASSET-RELEASE-CHECKLIST.md`
- `tests/calloria-asset-register-contract-v82013.test.mjs`
- `INSTALL-GUI-v8.20.13.md`
- `VERIFICATION-v8.20.13.md`

## GUI installation

1. Back up the current CALLORIA project folder.
2. Extract the ZIP.
3. Copy the listed replacement files into the existing repository root.
4. Merge the new `docs/` and `tests/` files into the existing folders. Do not replace either folder wholesale.
5. Review the exact changed-file list in GitHub Desktop.
6. Commit as `CALLORIA v8.20.13 — reconcile 3D asset provenance and gaps`.
7. Push only after reviewing the complete diff.

## Acceptance boundary

The added test is included in the existing `tests/*.test.mjs` glob. It checks documentation/source consistency, not runtime GLB downloads or rendering. Run the complete suite and the existing build chain after merge. Do not describe this documentation patch as asset completion or a commercial release certificate.
