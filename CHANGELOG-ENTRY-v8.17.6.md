# CALLORIA v8.17.6 — Mobile Navigation & Release Clarity

## Added and improved
- Replaces the phone-width 17-item horizontal navigation strip with five primary destinations and a grouped More sheet.
- Preserves all current destination IDs and the application's existing delegated navigation handler.
- Keeps the active route, disabled permissions and live destination count badges in sync.
- Adds safe-area support, touch-sized navigation, focus management, Escape-to-close and a dedicated close action.
- Retains access to Customer Care in the More sheet.
- Hides the mobile dock during launch, immersive gameplay and recruitment assessment modes.
- Updates the in-app release label to v8.17.6.
- Replaces the release-evidence-only root README with current product/developer documentation and updates the roadmap to the current v8.17.x source line.

## Preserved
- Existing recruitment, assessment, training, offer, employment, shift, CRM, channel, supervisor, QA and workforce workflows.
- Existing 3D scene, GLB assets, Supabase configuration, environment variables, database schema and dependencies.
- Existing desktop navigation and all 17 `data-view` destinations.

## Verification boundary
- Focused v8.17.6 navigation tests and JavaScript syntax checks pass in the preparation workspace.
- The complete repository check/test suite, production Vite build, real-device browser walkthrough and deployment must still pass before the release is treated as live.
