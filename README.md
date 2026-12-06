# CALLORIA

CALLORIA is RuffNeck Entertainment's contact-centre career and operations simulator. It combines a guest-first career entry flow, simulated customer-service work, training and quality workflows, and an interactive Three.js workplace.

## Current source baseline

The application shell identifies the current source line as **v8.19.5**. The npm package version is independently maintained as **0.3.0**; these labels are different release identifiers and must not be assumed to match.

The main simulator is a browser application built with Vite, Three.js and Node.js 22. Public career exploration and guest play are designed to work without mandatory registration. Organisation/cloud functions require the relevant authenticated organisation context.

## Current capability areas

- Guest-first career entry, candidate assessment and simulated recruitment progression.
- Learning, product knowledge, OJT and supervised practice workflows.
- Simulated inbound/outbound contacts, digital operations, CRM, cases and customer commitments.
- QA, coaching, supervisor support, workforce intelligence and career progression.
- An interactive 3D contact-centre floor with twelve addressable workstations, touch controls, collision-aware movement and wayfinding.
- Separate customer-care and specialist operations pages.

The presence of a workflow or interface does not, by itself, mean an external provider is connected or that the workflow is certified for live customer use.

## Development and verification

The project pins Node.js to the 22.x line. Its standard build is `npm run build`; the configured prebuild and postbuild hooks run source, navigation, integration and artifact checks. The package test script runs the Node regression suite serially.

A release candidate must pass the complete regression suite, source/integration checks, production build, static asset audit and deployment smoke checks. Failing tests must be repaired or shown to be obsolete with updated contract coverage; tests must not be skipped to obtain a green result.

## Commercial release status

CALLORIA is **not a finished commercial product** until all applicable release and acceptance gates pass. Remaining work includes physical-device QA on representative Android devices and desktop browsers, complete user-journey acceptance, external provider verification, security and privacy review, tenant-isolation validation, operational monitoring, backup/restore exercises and documented support procedures.

The current 3D world includes locally generated procedural geometry and staff. Historical third-party model references in `ASSET-SOURCES.md` are not proof that those models are currently bundled, loaded or independently licence-verified. Any model promoted to a commercial release must be inspected, licence-checked and hosted from an approved first-party location.

## Product boundaries

Local simulation screens do not constitute a production PBX, SIP trunk, live dialler, WhatsApp Business API integration, live social inbox, payment gateway or enterprise CRM connector. Each real service must be separately configured, secured, contracted and tested before being sold as an active production integration.

See `PRODUCT-ROADMAP.md`, `ASSET-SOURCES.md` and `SUPABASE-SETUP.md` for the current roadmap, asset considerations and backend setup notes.
