# Verification — FLOORSHIFT 3D v8.15.7

## Automated checks

- Node integration tests: see `TEST-NODE-RESULTS-v8.15.7.txt`.
- Chromium fixture checks: see `TEST-BROWSER-SMOKE-v8.15.7.json` and `TEST-RESULTS-v8.15.7.txt`.
- CSS parse: see `CSS-PARSER-RESULT-v8.15.7.txt`.
- ZIP archive integrity: verified by `zipfile.testzip()`.
- JavaScript syntax: plugin and runtime checked with Node.

## Browser fixture scope

The browser runner uses a synthetic fixture derived from the inspected `routing-control.html` markup and the dynamically rendered `.queue-card` / `.assignment-card` classes. It checks 320/360/390/430px portrait, 844x390 landscape, 768x1024 tablet, and 1024x768 / 1280x800 desktop. It is not a browser test of the live deployed application, authentication, API, or Supabase data.

## Not run

- Full Vite production build: the complete application repository and installed dependencies are not present in this package workspace.
- GitHub Actions, Vercel deployment, live authenticated routing, Edge Function interactions, or physical iOS/Android devices.

## Outcome boundary

The package-level integration, CSS, syntax and synthetic-browser results validate this overlay's own contracts and layouts only. Production build success and whole-application mobile responsiveness remain unverified until the overlay is installed and the real repository is built and exercised.
