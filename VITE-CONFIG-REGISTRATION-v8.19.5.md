# Required Vite plugin registration — v8.19.5

The v8.19.5 touch-control transform composes on the transformed output of v8.19.4. Keep the current plugin order and add this transform after the v8.19.4 pointer-ownership transform.

## Add the import

Add alongside the existing local build-plugin imports in `vite.config.js`:

```js
import { calloriaGameplayTouchControlOwnershipPlugin } from './build/calloria-gameplay-touch-control-ownership-plugin-v8195.js';
```

## Add the plugin call

Add this after `calloriaGameplayPointerOwnershipPlugin()` in the existing plugin list:

```js
calloriaGameplayPointerOwnershipPlugin(),
```

add:

```js
calloriaGameplayTouchControlOwnershipPlugin(),
```

The required sequence is:

```js
calloriaGameplayTouchLookPlugin(),
calloriaGameplayPointerOwnershipPlugin(),
calloriaGameplayTouchControlOwnershipPlugin(),
```

Do not remove or reorder the existing CALLORIA plugins. Add the v8.19.5 registration once.

## Fail-closed source check

The plugin checks ten exact source anchors against the output of the previous transforms. If Vite reports an anchor mismatch, stop and review the current `js/production-world.js`; do not bypass the refusal.
