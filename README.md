# CALLORIA v8.20.15 — GLB Asset Workflow Safety

This is a focused overlay for the existing CALLORIA repository.

It makes the GLB asset workflow read-only by default. Push events audit source GLBs only. Manual optimization is opt-in and produces review artifacts outside the deployed `public/` tree. The workflow no longer writes generated assets back to `main`.

See `docs/GLB-ASSET-OPTIMIZATION-POLICY-v8.20.15.md` for scope and the release process.
