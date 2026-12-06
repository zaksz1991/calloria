# Required Vite plugin registration — v8.19.4

The v8.19.4 pointer-ownership transform must run after the v8.19.3 touch-look sensitivity transform. Keep all other CALLORIA plugin registrations and their existing order unchanged.

## 1. Add this import

Add alongside the existing local build-plugin imports in `vite.config.js`:

```js
import { calloriaGameplayPointerOwnershipPlugin } from './build/calloria-gameplay-pointer-ownership-plugin-v8194.js';
```

## 2. Add this plugin call

Add exactly once to the existing `plugins: [ ... ]` array, immediately after:

```js
calloriaGameplayTouchLookPlugin(),
```

Add:

```js
calloriaGameplayPointerOwnershipPlugin(),
```

The relative order must be:

```js
calloriaGameplayTouchLookPlugin(),
calloriaGameplayPointerOwnershipPlugin(),
```

Do not remove or reorder any other plugin. Do not duplicate either entry.

## 3. Build behaviour

The transform checks eight source anchors and refuses to patch when an anchor is missing or appears more than once. Do not bypass a refusal: it indicates that `production-world.js` has changed and needs a source-specific review.
