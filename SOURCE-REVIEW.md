# CALLORIA v8.17.8 — Source review

## Source basis

This package is cumulative from the prepared v8.17.7 source package in the current working set. It carries forward the v8.17.6 mobile navigation layer and v8.17.7 mobile assessment layer, then adds a small accessibility runtime, stylesheet and pure helper module.

## Change rationale

The carried-forward shell provides the main workspace (`#viewRoot`), the app's main region, a game launch surface, existing sidebar navigation, mobile navigation and dynamic view rendering. The new layer improves access to these existing surfaces for keyboard users and assistive technology without replacing their event handlers.

## Implementation boundaries

- Adds a keyboard-visible skip link and focuses the visible content surface.
- Adds one polite status region and announces only concise active-view/heading text.
- Does not steal focus during route changes.
- Suppresses page announcements while the body is in launch, game-playing or immersive mode.
- Uses CSS media features for reduced motion, increased contrast and forced colours.
- Does not intercept Escape or alter existing dialog keyboard behaviour.
- Does not modify scoring, recruitment, CRM, game state, routing logic, persistence or service integrations.

## Limits

The full live application source and browser runtime were not part of this package's local source base. The adapter is wired to stable shell landmarks visible in the inherited index and needs browser and screen-reader acceptance testing against the integrated application. This is not a certification of WCAG conformance.
