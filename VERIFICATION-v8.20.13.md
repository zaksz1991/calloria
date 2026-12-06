# CALLORIA v8.20.13 — Verification

## Local package checks

- Asset-register contract tests: **8 passed, 0 failed**.
- New test module syntax (`node --check`): passed.
- CSV parser / required columns / unique asset IDs: passed.
- Required documentation and fixture paths: present.
- ZIP integrity: checked after archive creation.

## Reviewed-source consistency

The test uses actual project source files when installed in the repository. The bundled reduced fixtures allow the package test itself to be validated in isolation; those fixtures are not production source files and are never installed over the application.

## Not performed

- Full repository `npm test`.
- Full `npm run check`.
- Vite production build or post-build asset audit.
- GLB download, checksum verification or runtime network request.
- Browser/WebGL rendering or Android/iOS device checks.
- Independent legal opinion on third-party rights.

This release reconciles asset documentation and adds a source-consistency test. It does not close the remaining asset gaps or certify commercial release readiness.
