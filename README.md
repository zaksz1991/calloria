# CALLORIA v8.19.3 — Touch Look Sensitivity

This cumulative mobile gameplay enhancement adds an optional touch camera-look sensitivity setting to the 3D first-person workplace.

- **Soft:** 0.70× camera look speed.
- **Normal:** 1.00× default camera look speed.
- **Fast:** 1.35× camera look speed.

The setting is stored locally on the device. It changes only mobile/coarse-pointer look movement, not player walking speed or desktop mouse-look. The release preserves the preceding v8.17.6–v8.19.2 navigation, assessment, accessibility and gameplay overlays.

**Important integration requirement:** register `calloriaGameplayTouchLookPlugin()` in the existing `vite.config.js` as described in `VITE-CONFIG-REGISTRATION-v8.19.3.md`. Do not replace the Vite configuration or remove existing plugins. The transform verifies exact renderer anchors and fails the build if the current source differs, avoiding a silent no-op or partial modification.

This ZIP is a cumulative overlay, not a full application backup. Preserve the existing `js/main.js`, `js/production-world.js`, `public/assets/`, all GLBs, `.git`, environment configuration, Supabase setup, Vercel settings and every unlisted file.
