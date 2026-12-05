# GUI Installation — FLOORSHIFT 3D v8.16.6

## Package type

Cumulative targeted overlay. It assumes v8.16.0 through v8.16.5 and the intervening build-gate corrections have already been installed in `zaksz1991/calloria`.

## Replace the root Vite configuration

1. Open the GitHub repository `zaksz1991/calloria` on the `main` branch.
2. Open `vite.config.js` and choose Edit.
3. Replace the complete file with the package's `vite.config.js`.
4. Confirm that the existing plugin imports remain in the config and that `calloriaVoiceOperationsMobileV8166Plugin()` is registered immediately after `calloriaAssetInspectorMobileV8165Plugin()`.
5. Commit the change.

## Add the new production files

Add these exact paths using GitHub's **Add file → Create new file**:

- `build/calloria-voice-operations-mobile-v8166.mjs`
- `public/calloria-voice-operations-mobile-v8166.css`
- `public/calloria-voice-operations-mobile-v8166.js`

Paste each complete file from the package and commit.

## Replace the carried-forward build validators

The package contains the known-correct copies of these files. Replace them with the included versions so the cumulative Vite config and validators are aligned:

- `build/calloria-operations-intelligence-mobile-v8162.mjs` — includes the v8.16.3 correction for the quoted/unquoted Authorization property key, while requiring `session.access_token` as a Bearer token.
- `build/calloria-customer-care-mobile-v8164.mjs`
- `build/calloria-asset-inspector-mobile-v8165.mjs`

Do not replace `js/voice-console-workbench.js` or `styles/voice-console.css`.

## Preserve original application files

Keep all other repository files, including:

- `voice-console.html`
- `js/voice-console-workbench.js`
- `styles/voice-console.css`
- Supabase Edge Functions, migrations, environment variables and package files
- Existing `public/assets/` and GLB/GLTF models
- Previous v8.14, v8.15 and v8.16 mobile assets and plugins
- `.git` history and all other existing application source files

No new npm dependency, environment variable, Supabase migration or Edge Function is introduced.

## Suggested commit message

`v8.16.6: make Voice Operations responsive on mobile`

## Deployment check

Inspect the next Vercel deployment log. Confirm that installation preflight, navigation audit, v8 integration audit and each plugin's `configResolved` checks complete, then confirm Vite proceeds into normal production bundling. This package was not run against the full repository and does not claim the production build or deployment has succeeded.
