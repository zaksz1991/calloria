# CALLORIA — Reconciled 3D asset gap report

**Release note:** v8.20.13 asset-provenance reconciliation  
**Baseline reviewed:** current public `main` source files as inspected on 6 December 2026  
**Status:** source configuration reviewed; actual production/browser loading is not certified by this report.

## Important correction to the previous report

The earlier `ASSET_GAP_REPORT.md` said that ergonomic workstation chairs and QA/supervisor glass partitions had no matching GLB integration. That statement is stale. The current source contains a CC0 task-chair integration and a CC0 glazed-partition integration, as well as an external CC0 lobby scene and lobby greenery. These assets are configured as remote runtime loads. Their configuration is evidence of integration intent, **not** proof that the files loaded successfully in a production browser.

## Current asset status

| Asset category | Current evidence in source | Delivery mode | Status for release |
|---|---|---|---|
| Agent workstation desk | Existing local GLB is listed in the earlier asset-gap report | Repository/local asset | Presence and provenance must be checked against current production artifact |
| Workstation computer/monitor | Existing local GLB is listed in the earlier asset-gap report | Repository/local asset | Presence and provenance must be checked against current production artifact |
| Reception desk | Existing local GLB is listed in the earlier asset-gap report | Repository/local asset | Presence and provenance must be checked against current production artifact |
| Headset | Existing local GLB is listed in the earlier asset-gap report | Repository/local asset | Presence and provenance must be checked against current production artifact |
| Staff characters (5) | `calloria-cc0-staff-glb-bundle-plugin.mjs` pins five Gobkit source URLs, writes local GLBs and a manifest with per-file SHA-256 | Build-time download, then bundled locally | CC0 source metadata is documented; verify latest build manifest, animation mode, file delivery and visual suitability |
| Ergonomic workstation task chair | `office-chair-policy.js` defines a CC0 3DAssets CDN URL and validation envelope; `cc0-office-chair-integration.js` batches/places validated chair geometry | External runtime CDN | Integration configured; runtime load, geometry fit and real-device performance must be proven |
| Reception lobby scene | `cc0-office-lobby-policy.js` defines a CC0 3DAssets CDN URL and geometry limits; `cc0-office-lobby-integration.js` validates, batches and falls back | External runtime CDN | Integration configured; runtime load, composition and visual quality must be proven |
| QA/supervisor glazed partitions | `cc0-glazed-department-partitions.js` defines a CC0 model, dimensions, limits and replacement rules | External runtime CDN | Integration configured for selected partition panels; not a complete office partition set |
| Reception greenery | `cc0-lobby-greenery-integration.js` defines a CC0 plant model and bounded placement policy | External runtime CDN | Integration configured; planter anchor discovery and runtime placement must be proven |
| Server racks and IT service counter | No matching first-party asset integration established by the reviewed evidence | Primitive/fallback or missing model | Acquisition/integration gap |
| Staff lounge (sofa, coffee table, kitchenette, water dispenser) | No matching first-party asset integration established by the reviewed evidence | Primitive/fallback or missing model | Acquisition/integration gap |
| Training-room furniture | No complete matching GLB set established by the reviewed evidence | Primitive/fallback or missing model | Acquisition/integration gap |
| Visitor/waiting seating and access-control props | Some reception elements are included in the lobby scene/fallback object list; comprehensive placement is not established | Mixed scene/fallback | Partial; needs visual acceptance |
| Full office shell, room partitions outside selected glass panels, HVAC/ceiling fixtures and decorative props | No complete approved asset set established by the reviewed evidence | Primitive/instanced geometry | Partial; needs visual acceptance and asset planning |

## Release interpretation

1. Do not label remote CDN assets as locally bundled assets.
2. Do not mark a model "loaded" from a source URL or integration constant alone. Require a successful browser network request, GLTF parse, geometry validation and placement event.
3. Keep procedural/primitive fallback geometry until the replacement asset is loaded and validated. The current chair and lobby integration code is designed around this fail-safe behavior.
4. Before institutional use, prefer pinned, versioned, first-party copies of approved GLBs. Retain original source URLs, CC0 evidence, download date, SHA-256, model metrics and any modifications.
5. The final visual review must inspect scale, orientation, materials, clipping, collisions, accessibility clearances and performance on low-tier mobile hardware.

## Sources inspected

- `build/calloria-cc0-staff-glb-bundle-plugin.mjs`
- `js/office-chair-policy.js`
- `js/cc0-office-chair-integration.js`
- `js/cc0-office-lobby-policy.js`
- `js/cc0-office-lobby-integration.js`
- `js/cc0-glazed-department-partitions.js`
- `js/cc0-lobby-greenery-integration.js`
- Existing `ASSET_GAP_REPORT.md`

This report intentionally distinguishes code-level configuration from binary and runtime verification.
