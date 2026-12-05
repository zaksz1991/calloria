# CALLORIA v8.18.5 — Dynamic Navigation Resilience

This cumulative enhancement updates CALLORIA's mobile navigation so it follows the current navigation inventory at runtime.

Previously, the mobile dock and More menu built a one-time copy of the desktop sidebar. If the application later added, removed, hid or relabelled a destination, the mobile copy could remain stale until a reload. v8.18.5 makes the desktop sidebar the live source of truth and reconciles the mobile navigation when it changes.

## User-visible improvements

- Newly available workspaces appear without requiring a reload.
- Removed or hidden workspaces disappear from the mobile navigation.
- Disabled permissions stay disabled in the mobile copy.
- Updated names and icons are reflected in the dock and More sheet.
- Future route identifiers not in the predefined groups are retained under **Other**.
- Search remains active when the destination list refreshes.
- Keyboard focus is restored when the focused More-menu destination survives a refresh.

## Scope

This is a cumulative mobile/accessibility overlay based on v8.18.4. It retains the v8.17.6–v8.18.4 support modules and tests. It does not contain CALLORIA's complete application runtime, full base styles, package manifests, environment configuration, 3D asset library or GLB files.

See `INSTALL-GITHUB-v8.18.5.md`, `SOURCE-REVIEW.md` and `VERIFICATION-v8.18.5.md` for merge scope and checks.
