# CALLORIA Product Roadmap

## Current source baseline

The main application shell identifies the current source line as **v8.19.5**. This is a source/release-line label, not proof that a production deployment has passed commercial certification. Release status must be tied to CI, build-artifact, deployment and acceptance evidence. The npm package version (**0.3.0**) is maintained separately from the application release label.

## Delivered capability areas in the current source tree

These are application capability areas, not claims that every external provider is activated or that each module has passed current production acceptance.

- **Career entry:** guest access, candidate assessment, practical service assessment, recruitment decisions and employment progression.
- **Training:** role and product learning, OJT practice, knowledge operations and supervised skill development.
- **Customer operations:** simulated inbound/outbound work, voice practice, digital channel workspaces, customer context and interaction handling.
- **Case management:** CRM, customer history, case follow-up, callback commitments and agent handover.
- **Quality and leadership:** QA review, supervisor assistance, customer-promise control and workforce intelligence.
- **Performance and progression:** shift records, performance views, career development and role progression.
- **3D workplace:** interactive contact-centre environment, procedural staff and office models, workstation interactions, collision-aware movement and device-aware controls.
- **RuffNeck service ecosystem:** customer support and product/service discovery workflows.
- **Operations tooling:** routing, sales, support intake, voice operations, knowledge operations, reporting and organisation administration entry points.
- **Mobile adaptation:** responsive layers and focused mobile workflows across the main simulator and specialist operations pages.

## Priority 1 — Release reliability

- Run and retain evidence for the full repository check, full test suite, Vite build and post-build asset/entry-point audit on every release candidate.
- Ensure source release labels, in-app release labels, package metadata, changelog and roadmap identify the same release lineage while clearly distinguishing package version from app release line.
- Keep regression diagnostics useful without masking, skipping or quarantining failing tests.
- Maintain reproducible dependency/runtime pins and review dependency/security advisories before production releases.

## Priority 2 — End-to-end usability

- Complete phone, tablet and desktop walkthroughs across the main app and every specialist entry point.
- Verify every navigation destination, permission state, empty state, error state, back/close path and save/restore path.
- Validate assessment, practical call, offer, OJT, active shift, customer work, CRM, handover, supervisor review and career progression as one continuous journey.
- Validate keyboard navigation, focus management, contrast, screen-reader names, reduced motion and touch target sizes.

## Priority 3 — 3D assets and device performance

- Revalidate commercial-use licences and provenance for every bundled model, texture, animation, font and sound asset.
- Pin first-party copies of approved assets with recorded hashes and a maintained asset register.
- Audit mesh size, triangles, draw calls, material count, skeletons, animations, LODs and compression for any 3D asset promoted to production.
- Test real rendering performance, low-memory behaviour and battery impact on representative mid-range Android devices and supported desktop hardware.
- Provide tested quality presets and a clear fallback path where device capability is limited.

## Priority 4 — Commercial service operations

- Verify every external provider integration independently: account ownership, production credentials, webhook signatures, retries, idempotency, rate limits, delivery receipts, opt-out rules and incident handling.
- Keep synthetic simulations clearly separated from actual telephony, messages and customer records.
- Complete tenant provisioning, role-based access, tenant-isolation tests, organisation offboarding and customer-data export/deletion workflows.
- Define subscription entitlements, onboarding, support ownership, service hours, escalation, incident communication, backup retention and recovery objectives.
- Complete privacy, security, data-processing, acceptable-use and customer-contract reviews before processing client data.

## Priority 5 — Operational intelligence and scale

- Measure concurrency, queue simulation load, API limits, database performance and 3D session resource use under realistic load.
- Add actionable health monitoring, structured error reporting, deployment rollback procedures and operational runbooks.
- Validate backup restore, account recovery, local-to-cloud progress handling and organisation continuity with repeatable tests.
- Expand multiplayer or live collaboration only after authorisation, privacy, tenancy and concurrency controls are independently tested.

## Product principles

1. Public career exploration and core guest play remain accessible without mandatory registration.
2. Account creation is optional unless a cloud or organisation feature genuinely requires authentication.
3. Simulated customer work is labelled as simulated and uses synthetic records.
4. Real customer channels are never implied by the presence of a local inbox or simulator screen.
5. Customer data and organisation records remain tenant-isolated.
6. Player counts, performance claims and provider status are evidence-based; no values or integrations are fabricated.
7. Advertising and sponsorship are approved, disclosed and non-obstructive.
8. A feature is not commercially released until it has passed its relevant acceptance and operational gates.

## Explicit scope boundaries

CALLORIA's current source contains simulation and operations interfaces, but that does not establish a production PBX, SIP trunk, live dialler, WhatsApp Business API, live social inbox, payment gateway, enterprise CRM connector or real-time multi-agent contact-centre deployment. Each must be separately integrated, secured, contracted and verified before it is offered to a client as a live service.
