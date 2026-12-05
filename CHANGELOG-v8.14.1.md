# FLOORSHIFT 3D / CALLORIA v8.14.1 — Mobile Layer Activation

## Confirmed defect

The current public `main` branch contains the v8.14 shared mobile stylesheet, browser runtime and Vite injection plugin, but `vite.config.js` did not import or register that plugin. As a result, the shared responsive layer could exist in the repository without being injected into the application's built HTML pages.

## Changes

- Replaces `vite.config.js` with the current public-main configuration plus the missing v8.14 mobile plugin import and registration.
- Registers the mobile plugin after the production integration gate; the existing workforce plugin sequence and multi-page inputs remain unchanged.
- Adds a configuration-time contract to the Vite plugin. It fails the build if the mobile plugin is absent/duplicated, registered before the integration gate, any of the 20 HTML inputs is missing, either mobile asset is missing, or the site base is not `/`.
- Retains post-order HTML injection of the mobile CSS and interaction/audit runtime.
- Adds seven focused tests for registration, route coverage, asset presence, configuration validation and idempotent HTML injection.

## Scope boundary

This is an activation and build-integrity repair. It does not certify the visual quality, layout correctness, touch usability, or successful workflow completion of every screen on physical devices. The 20 HTML pages still require visual and interaction acceptance at the defined phone/tablet sizes.
