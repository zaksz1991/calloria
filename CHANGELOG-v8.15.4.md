# v8.15.4 change log

## Knowledge Operations mobile workspace
- Added a responsive collapsible staff navigation menu.
- Added a phone-only records/editor navigation state with a back-to-records button.
- Kept desktop dual-panel layout and normal desktop navigation.
- Improved narrow form grids, 16px form control typography, long JSON fields, announcement form stacking and touch targets.
- Removed sticky form action overlap; approval/publication actions remain in normal document flow and are reachable at the end of the editor.
- Added safe-area padding, landscape behavior and reduced-motion handling.
- Scoped all styles/runtime to `knowledge-operations.html` through the new Vite plugin.
- Carried forward the v8.15.3 correction that validates the dynamically rendered Case Desk editor in its workbench source instead of requiring its class in the static HTML shell.

## Protected behavior
No existing data, authentication, permissions, approval, publishing or announcement API logic is rewritten. The runtime only changes responsive view state and navigation focus.
