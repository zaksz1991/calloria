# Verification — FLOORSHIFT 3D v8.16.1

## Automated checks

- Node plugin/integration tests: **14/14 passed**.
- Chromium responsive viewport cases: **9/9 passed**.
- Individual browser assertions: **178**.
- Viewports: 320x740, 360x800, 390x844, 430x932, 844x390, 768x1024, 900x900, 1024x768, 1280x800.
- CSS parser errors: **0**.
- `node --check` for Vite config, plugin and mobile runtime: **passed**.
- ZIP integrity: **passed after packaging**.

The browser fixture checked mobile navigation/menu state, Escape and outside-click behavior, focus restoration, request/track shortcuts, product-card selection/focus restoration, narrow-screen form controls, consent touch target, submit control size, generated long-code wrapping and horizontal overflow. Desktop checks confirmed the original two-column guest portal, three-column product selector and three-column private tracking form remain visible.

## Source validation

The plugin checks `support-router.html`, `styles/support-router.css`, `js/support-router-workbench.js` and `js/routing-engine.js` at Vite configuration time. It requires the original request submit and private status handlers, existing `validateCustomerRequest()` and `redactSensitive()` rules, the storage-consent control, and the supportRouter multi-page build input. The new runtime only adds navigation/scroll/focus presentation behavior; it does not make API calls or handle tokens.

## Not performed

- Full repository `npm run build` / Vite production build was not run in this isolated overlay workspace.
- GitHub Actions and Vercel deployment were not triggered.
- Live Supabase Edge Function submission/status checks, encryption, routing decisions and token lifecycle were not executed.
- Physical Android/iPhone testing and assistive-technology testing were not performed.

Browser checks use a synthetic fixture based on the current public source structure and workbench contracts. They verify the responsive presentation layer, not the complete live application.
