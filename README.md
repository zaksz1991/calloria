# FLOORSHIFT 3D v8.16.9 — Organisation Admin Build-Gate Hotfix

A one-file production hotfix for the v8.16.8 Organisation Administration Vite validator.

## Root cause

The Vercel deployment at commit `a0f1b7a` passed install preflight, navigation audit, the v8 integration audit and all preceding plugin configuration checks. It stopped in `configResolved()` because the organisation plugin demanded the literal substring `class="org-grid"`.

The real renderer uses valid multi-class markup:

```html
<div class="grid two org-grid">
<div class="ops-summary-grid org-summary-grid">
```

The exact-string check incorrectly treated a class token as though it had to be the only value in the HTML class attribute. The class names and renderer are present; this is a validator false positive.

## Correction

The existing plugin name, exported function, plugin ordering, Vite configuration registration, stylesheet injection and CSS contracts are retained. Static class values are now tokenised so a required class can be validated within a multi-class attribute. Dynamic template expressions are stripped before token comparison, preventing a computed expression from falsely satisfying a static contract.

The validator continues to reject genuinely missing organisation classes, missing renderer functions, missing files, invalid Vite base paths and incorrect plugin order.

## Production installation

Replace only:

`build/calloria-organization-admin-mobile-v8168.mjs`

Do not replace `vite.config.js`. Do not add another plugin registration. No CSS, JS application renderer, Supabase function, database migration, environment variable or authentication change is required.

See `INSTALL-GITHUB-v8.16.9.md`.
