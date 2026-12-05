# Verification — FLOORSHIFT 3D v8.16.7

## Automated results

| Verification | Result |
|---|---:|
| Node integration/regression tests | 13 passed, 0 failed |
| Chromium browser assertions | 353 passed, 0 failed |
| Viewport configurations | 9 |
| CSS parser | 11 top-level rules parsed, 0 syntax errors |
| `node --check` for Vite config, plugin and runtime | Passed |
| Browser document horizontal-overflow assertions | 0 failures |
| ZIP integrity (`ZipFile.testzip`) | Passed |

### Viewports

- 320 × 740, 360 × 800, 390 × 844 and 430 × 932 portrait phones
- 844 × 390 landscape phone
- 760 × 1024 and 768 × 1024 tablet configurations (768px run with coarse pointer enabled)
- 1024 × 768 and 1280 × 800 desktop

### Behaviour covered

- Launcher sizing and no horizontal overflow.
- Suppression of duplicated floor headings under the game-first launch screen.
- Mobile menu injection, hidden state while in launch/immersive modes, drawer opening, scrollability, 44px navigation targets, Escape/backdrop dismissal, focus restoration and close-on-navigation.
- Desktop sidebar restoration and mobile trigger suppression.
- Fullscreen immersive canvas/HUD bounds.
- Touch-control visibility and target dimensions on phones, coarse-pointer landscape and coarse-pointer tablet.
- Station sheet remains below the immersive header and above touch controls; sheet content scrolls internally in short landscape mode.
- Proximity and pointer-lock hints are hidden while the station sheet is open and restored after it closes.
- Keyboard-only movement reminders are removed on touch devices.

## Test method and limitations

The Chromium runner uses a synthetic HTML/CSS fixture that mirrors the inspected production class names, IDs, layout structure and interaction contracts. It does not execute the production `js/main.js`, initialise Three.js, load the real GLB/GLTF assets, connect to Supabase or enter a real authenticated employment session. Its canvas background and station content are placeholders for layout testing. The screenshots in `evidence/` are fixture captures, not screenshots of the live website.

The following checks were **not** performed as part of this package:

- Full Vite production build against the complete repository.
- GitHub Actions or Vercel deployment.
- Browser testing against `https://calloria.vercel.app`.
- Real WebGL/Three.js rendering, GLB loading, frame-rate profiling or device-memory profiling.
- Physical Android or iPhone testing, including safe-area behaviour on actual hardware.

Therefore, 353 passing fixture assertions must not be interpreted as certification of the entire application or proof that this release has deployed. The next Vercel run must pass the repository's build preflights, all integration audits, configuration resolution and actual Vite bundling.
