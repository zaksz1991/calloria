# CALLORIA 3D asset release checklist

This checklist applies to the exact commit being considered for commercial release.

## Binary and provenance

- [ ] Every production GLB has an identified source and recorded licence evidence.
- [ ] Every locally stored GLB has a SHA-256 recorded against the release manifest.
- [ ] The five staff-model build outputs and `calloria-cc0-staff-manifest.json` are retained as CI artifacts.
- [ ] Remote chair, lobby, partition and greenery dependencies are either vendor-pinned locally or explicitly accepted as third-party runtime dependencies with tested fallback behaviour.
- [ ] The licence evidence covers commercial use and any modifications/redistribution contemplated by CALLORIA.

## Structural validation

- [ ] GLB version/header/chunk lengths are valid.
- [ ] Geometry, material and texture limits pass the asset-specific policy.
- [ ] Dimensions and floor origin fit the authored placement envelope.
- [ ] No unwanted external texture/resource URLs remain.
- [ ] Animation clips and rig support are reported accurately; no animation capability is inferred from a static mesh.

## Runtime acceptance

- [ ] The browser network panel confirms successful model requests or explicitly documented fallbacks.
- [ ] Each integration emits a successful load and placement result.
- [ ] No uncaught GLTFLoader, WebGL, CORS or texture errors occur.
- [ ] Chair placement does not block movement or workstation interaction.
- [ ] Lobby/partition/greenery geometry has no obvious clipping, z-fighting or scale/orientation errors.
- [ ] The mobile low/balanced graphics tiers stay within the agreed performance budget.
- [ ] Scene disposal releases geometries, materials and textures on world exit/re-entry.

## Evidence retention

- [ ] CI run and commit SHA recorded.
- [ ] Build manifest, binary checksums and post-build artifact audit retained.
- [ ] Desktop, Android and iOS screenshots/test records retained.
- [ ] Any unresolved asset gap has an owner, risk rating and acceptance decision.
