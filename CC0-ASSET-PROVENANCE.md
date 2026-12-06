# CALLORIA — CC0 asset provenance register

**Purpose:** record the third-party CC0 asset sources currently configured by the public source tree. This is a provenance register, not a substitute for checking the exact downloaded binary, deployment artifact or rendered result.

## Staff character models — build-time bundled

The Vite staff bundle plugin pins the following Gobkit direct model URLs and records the declared CC0 source pack, role, project destination and binary SHA-256 in `calloria-cc0-staff-manifest.json` during the build:

| Model | Role | Source URL | Project path |
|---|---|---|---|
| OfficeLady | Customer experience agent | https://gobkit.com/freebies/human001/OfficeLady.glb | `public/assets/models/characters/agents/female-agent.glb` |
| Accountant | Customer experience agent | https://gobkit.com/freebies/human002/Accountant.glb | `public/assets/models/characters/agents/male-agent.glb` |
| Receptionist | Reception / customer welcome | https://gobkit.com/freebies/human002/Receptionist.glb | `public/assets/models/characters/agents/gp5woman.glb` |
| OfficeManager | Team leader / supervisor | https://gobkit.com/freebies/human002/OfficeManager.glb | `public/assets/models/characters/agents/mr-r.glb` |
| SalesRep | Customer experience agent | https://gobkit.com/freebies/human002/SalesRep.glb | `public/assets/models/characters/agents/office_lady_character.glb` |

The source manifest is described by the repository as CC0 1.0. The plugin distinguishes animated, skinned static-pose and static meshes; it does not invent animation clips. The production build must generate and retain the manifest and checksums for the exact binaries used.

## Office and lobby GLBs — external runtime sources

| Asset | Runtime module / policy | Source page | Runtime URL | Declared licence | Integration status |
|---|---|---|---|---|---|
| Office task chair | `js/office-chair-policy.js` | https://3dassets.dev/assets/police-station-and-detective-office-office-chair-task-fea6fec9 | https://cdn.3dassets.dev/assets/29956/v1/model.glb | CC0 1.0 Universal | External runtime GLB; metrics/placement validation in `js/cc0-office-chair-integration.js` |
| Office lobby / facilities starter scene | `js/cc0-office-lobby-policy.js` | https://3dassets.dev/packs/office-lobby-and-facilities | https://cdn.3dassets.dev/assets/26326/v1/model.glb | CC0 1.0 Universal | External runtime GLB; metrics/placement validation in `js/cc0-office-lobby-integration.js` |
| Glazed department partition | `js/cc0-glazed-department-partitions.js` | https://3dassets.dev/assets/downtown-office-interiors-glazed-partition-module-0a8e7f14 | https://cdn.3dassets.dev/assets/17051/v1/model.glb | CC0 1.0 Universal | External runtime GLB; selected QA/supervisor panels validated before replacement |
| Lobby bird-of-paradise clump | `js/cc0-lobby-greenery-integration.js` | https://3dassets.dev/assets/botanical-glasshouse-and-palm-house-botanical-glasshou-c9003ec1 | https://cdn.3dassets.dev/assets/38580/v1/model.glb | CC0 1.0 Universal | External runtime GLB; bounded planter-anchor placement |

The stated CC0 licences are the values recorded in CALLORIA's source configuration. Confirm the publisher's current licence page and retain an evidence capture for each release. CC0 deed: https://creativecommons.org/publicdomain/zero/1.0/.

## Locally stored office assets

The existing gap report identifies local GLBs for the agent workstation desk, workstation computer/monitor, reception desk and headset. Their **binary presence and per-file licence/source record must be verified against the exact release artifact** before treating them as commercially cleared. Do not infer licensing from the word "free" or from a model file being present.

## Commercial release controls

For every asset in the approved release candidate, retain:

- Publisher/source page and direct source URL.
- Licence evidence and date checked.
- Download date and exact binary SHA-256.
- Original filename and repository/deployment path.
- GLB structural metrics, dimensions, texture sizes and triangle count.
- Any transformations, compression, material edits or derivative changes.
- Successful build artifact presence and browser load/placement evidence.

A remote runtime URL is a third-party availability dependency. It is not equivalent to a first-party, version-pinned asset. For a stable commercial release, vendor approved assets locally where licence terms permit and preserve attribution/provenance metadata.
