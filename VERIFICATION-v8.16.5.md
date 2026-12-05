# Verification — FLOORSHIFT 3D v8.16.5

## Results

| Verification | Result |
|---|---:|
| Node integration tests | 10 passed, 0 failed |
| Chromium assertions | 153 passed, 0 failed |
| Viewports | 9 (320×740 through 1920×1080) |
| Phone/tablet width transition | Passed |
| Horizontal document overflow | 0 failures |
| Detail focus/keyboard return | Passed |
| List/detail accessibility state (`aria-hidden`, `inert`) | Passed |
| CSS recursive parser | 74 qualified rules, 0 parser errors |
| JavaScript syntax checks | Passed |
| ZIP integrity | Passed |

## Browser test coverage

The Playwright fixture checks the library-first mobile state; selecting an asset; the asset-list rerender that the original workbench performs during selection; detail view visibility; hiding the library, introduction, summary and status panels in detail mode; back-button focus; return to selected row; Escape handling; `aria-hidden`; `inert`; preview and toolbar bounds; report-grid containment; document horizontal overflow; desktop two-panel restoration; and switching from phone to tablet and back.

Viewports: 320×740, 360×800, 390×844, 430×932, 844×390 landscape, 768×1024, 1024×768, 1280×800 and 1920×1080.

## Production-source inspection

The responsive layer was prepared against the public `asset-inspector.html`, `styles/glb-asset-inspector.css` and `js/glb-asset-inspector.js` structure. The build plugin checks the HTML contract and verifies the original viewer, loader, scan, report and approval workflow files before injecting CSS/runtime only into `asset-inspector.html`.

## Explicit limitations

- The browser fixture uses a placeholder preview, not a live Three.js renderer or real GLB files.
- GLB downloads, compressed asset decoders, model animation playback and real-device GPU/memory behavior were not tested by this fixture.
- The complete repository was not present in this workspace, so the full Vite production build was not run.
- GitHub Actions, Vercel deployment, live production and physical Android/iPhone testing were not performed.

Do not interpret the responsive fixture checks as production build or device certification.
