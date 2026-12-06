# Required Vite plugin registration — v8.19.3

This release needs a single new Vite plugin registration so the mobile look-sensitivity gain is applied inside the existing 3D camera controller.

1. Open the existing `vite.config.js` in the same CALLORIA project.
2. Add this import alongside the other local build-plugin imports:

   ```js
   import { calloriaGameplayTouchLookPlugin } from './build/calloria-gameplay-touch-look-plugin-v8193.js';
   ```

3. Add `calloriaGameplayTouchLookPlugin()` once to the existing `plugins: [ ... ]` array. Do not remove, reorder or duplicate any existing CALLORIA plugins. Keep it as the final CALLORIA plugin entry so its guarded transform runs after earlier source transforms:

   ```js
   calloriaGameplayTouchLookPlugin()
   ```

4. Save the file. Do not replace the whole Vite configuration and do not modify `package.json`, Node settings, Vercel settings or Supabase configuration for this release.

5. Confirm the build log contains no `CALLORIA v8.19.3 touch-look transform refused` error. The plugin intentionally fails the build when the expected renderer anchors are absent or ambiguous; do not bypass that error or force a partial transform.
