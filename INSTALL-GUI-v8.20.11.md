# CALLORIA v8.20.11 — GUI installation

**Package type:** Documentation-only overlay. It does not modify application runtime, npm scripts, Vite configuration, Supabase migrations, secrets or deployment settings.

## Files

Replace:
- `README.md`

Add:
- `docs/PRODUCT-CAPABILITY-BOUNDARIES.md`
- `docs/COMMERCIAL-RELEASE-OPERATIONS.md`

## Install with File Explorer / GitHub Desktop

1. Back up the existing CALLORIA working folder.
2. Extract this ZIP.
3. Open the existing CALLORIA repository in GitHub Desktop and choose **Repository → Show in Explorer**.
4. Copy the extracted `README.md` into the repository root and replace the existing README.
5. Copy the two files from the extracted `docs` folder into the existing repository `docs` folder. Create `docs` only if it does not exist.
6. Do not replace `package.json`, `vite.config.js`, workflow files, source, tests, Supabase configuration, `.env` files, `.git` or `public/assets`.
7. Review the three documentation changes in GitHub Desktop and commit them with: `CALLORIA v8.20.11 — product and commercial release documentation`.
8. Push after reviewing the exact change list.

## Validation boundary

This change improves public product documentation and operational release controls. It does not resolve or certify the outstanding test/build/deployment/device/security gaps. No runtime build is required solely for Markdown changes, but the full release gates still apply to the eventual production release.
