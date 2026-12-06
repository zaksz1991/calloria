# CALLORIA production HTTP smoke check

## Purpose

This is an additive live-deployment acceptance check. It does not change the Vite build, application runtime, package scripts, Supabase configuration or production database.

The GitHub Actions workflow runs manually or once daily against `https://calloria.vercel.app`. A manual run can target an HTTPS preview URL by supplying the `base_url` input.

## What it verifies

1. All 20 Vite HTML entry routes respond with complete HTML documents, and the live homepage release label exactly matches the source release manifest.
2. Same-origin CSS, JavaScript, image, font and module-chunk references discovered from those pages are reachable and have appropriate content types.
3. CSS `url()` / `@import` references and bundled JavaScript dynamic imports resolve to same-origin deployed resources.
4. The generated `calloria-staff-glb-diagnostics.html` and JSON report are publicly delivered.
5. Both staff and office runtime transforms are marked `patched` or `already-patched` in the build diagnostics.
6. All five approved staff GLB records are present, marked available, and have first-party output paths, byte counts and SHA-256 checksums.
7. Each deployed staff GLB has a valid glTF v2 binary header, the expected declared/file length and an exact SHA-256 match to the build-generated diagnostics.

The expected release identity is read from `public/calloria-release.json`; the deployed copy and live homepage label must match the source manifest exactly. The smoke check retries transient network/HTTP failures, fails on permanent HTTP errors, rejects cross-origin resource redirects, and caps individual asset responses at 48 MiB.

## Run it

In GitHub, open **Actions → CALLORIA production HTTP smoke → Run workflow**. Keep the default production URL for the live application, or enter an HTTPS preview deployment URL.

The scheduled job runs daily. It requires no secrets and does not make changes to the deployment.

## Scope and limitations

A passing result confirms public HTTP route and asset delivery plus staff GLB file integrity. It does not prove that Three.js rendered the characters correctly, that the models were visibly placed in the live scene, that input controls work on physical devices, or that protected Supabase workflows are secure. Those require browser/device acceptance and an independent scoped security/privacy review.

The check deliberately fails if the live release label is stale, unless the staff asset bundle is complete (5/5) and both build-time runtime transforms were included. Do not weaken those conditions solely to obtain a passing workflow.
