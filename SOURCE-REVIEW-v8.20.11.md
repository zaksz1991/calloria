# Source review — v8.20.11 Product Documentation

## Baseline inspected

- Public repository: `zaksz1991/calloria`, `main`.
- Current package manifest declares Node `22.x`, Vite `6.4.5`, Three.js `0.170.0` and Supabase JS `2.119.0`.
- Public `index.html` presents the release label `v8.19.5`, guest play, optional account access, and simulation framing.
- Live homepage explicitly states that CALLORIA is a simulation with no real customer data or calls; guest progress stays on the device and anonymous play statistics use a random browser ID.
- Existing `README.md` describes the v8.20.10 recovery-chain build fix rather than the customer-facing product.
- `ASSET_GAP_REPORT.md` documents missing office GLB asset categories; `CC0-ASSET-PROVENANCE.md` explicitly notes that provenance is not proof of visual suitability or runtime rendering.
- The production workflows define separate Node test, source check and production build jobs, joined by a strict release gate.

## Change set

- Replaces root README with customer, learner and maintainer product documentation.
- Adds a product-capability claims register separating simulated capabilities from connected-provider claims.
- Adds commercial release operations instructions and evidence register for CI, deployment, manual device acceptance, accessibility, security/privacy, backup/restore and support.

## Explicit non-changes

- No application runtime or HTML changed.
- No package scripts or dependencies changed.
- No build workflow or Vite plugin changed.
- No Supabase schema, RLS policy, Edge Function, secret or Vercel environment changed.

## Risks not resolved by this documentation package

- The latest Vercel log supplied by the user shows a failed Vite recovery-chain audit before this documentation package.
- GitHub Actions page last exposed production workflow run #113 / #262 on commit `3113e54`; no later passing run was visible during this review.
- Live site still labels the user-facing application `v8.19.5`.
- Manual desktop/mobile browser acceptance has not been evidenced.
- Security/privacy, backup/restore and support readiness have not been independently verified.
- Existing 3D asset-gap documentation lists office object categories still built from primitive/instanced geometry.

## Conclusion

This is a documentation and operating-control improvement, not a software certification. Its value is accurate product claims and a repeatable evidence process. Commercial certification remains blocked pending successful technical and operational evidence.
