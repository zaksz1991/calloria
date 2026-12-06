# Verification — CALLORIA v8.20.17

## Checks run

- Focused Node regression suite: 10 passed, 0 failed.
- Workflow source contract: read-only repository permission, checkout credential suppression, manual opt-in, default false, artifact-only output and no commit/push/promotion.
- Workflow YAML parsed with Ruby Psych where available.
- Archive integrity checked after packaging.

## Not run / not claimed

- Actual GitHub Actions run.
- Running gltf-transform against production GLBs.
- Visual comparison of original and optimized models.
- Vite production build, Vercel deployment or browser asset loading.
- Physical Android/iOS performance test.

This change removes automatic repository writes from the asset workflow. It does not connect the optimized runtime plugin, optimize deployed models, or certify the commercial release.
