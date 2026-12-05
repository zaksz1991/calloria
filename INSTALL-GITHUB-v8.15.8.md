# GUI installation — FLOORSHIFT 3D v8.15.8

## Package type

Cumulative targeted overlay, not a complete repository replacement. This package carries forward the v8.15.7 configuration and earlier mobile layers through Routing Control. It assumes the existing app source, multi-page entries, assets and Supabase configuration are present.

## Files to add or replace

1. Replace root `vite.config.js` with the included cumulative configuration. It adds the Voice Practice plugin after Routing Control.
2. Add `build/calloria-voice-practice-mobile-v8158.mjs`.
3. Add `public/calloria-voice-practice-mobile-v8158.css`.
4. Add `public/calloria-voice-practice-mobile-v8158.js`.
5. Retain `build/calloria-case-crm-mobile-v8152.mjs` from the carried-forward v8.15.3 corrected build-gate package.
6. Preserve the v8.15.7 Routing Control plugin and assets already included in this cumulative Vite configuration.

## GitHub website installation

- Open `https://github.com/zaksz1991/calloria` on the `main` branch.
- Upload the new `build` and `public` files into their matching folders using **Add file → Upload files**.
- Open `vite.config.js`, choose Edit, and replace its content with the included cumulative version. Confirm it still contains all existing original plugins, all Vite HTML inputs and the prior mobile plugin registrations.
- Commit the changes. No `package.json`, lockfile, dependency, environment variable, Supabase migration or Edge Function changes are required.

## Preserve

Do not delete or replace `js/voice-simulator-workbench.js`, `js/voice-simulator-engine.js`, `styles/voice-simulator.css`, the other build plugins, `.git`, `public/assets/`, GLB models, Supabase files, environment settings or any unlisted app pages.

## Deployment verification

After the GitHub commit, verify Vercel reports `[calloria-voice-practice-mobile-v8158] Voice Practice mobile layer ready for voice-simulator.html`, then confirm the complete production build passes. Test a staff login, starting a practice scenario, using actions, pausing/resuming, finishing, ACW submission, scoring and local history on real phone hardware. The fixture tests in this package do not substitute for production verification.
