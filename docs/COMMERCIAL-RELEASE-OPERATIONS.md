# CALLORIA commercial release operations

**Status:** Readiness procedure. This document does not certify the product.

## 1. Release identity

Every release candidate must be tied to one immutable Git commit. Record:

- Git commit SHA and branch/tag.
- User-facing release label.
- Vercel deployment ID, deployment URL and production alias.
- Node.js and npm versions.
- Lockfile hash and dependency audit result.
- GitHub Actions run IDs for both production workflows.
- Artifact checksums for the production output and any retained release archive.

Do not infer production deployment from a successful local build, a commit existing on `main`, or a deployment that failed before the production alias was updated.

## 2. Automated engineering gates

All gates must pass on the same commit SHA:

1. Dependency installation and install preflight.
2. Complete Node test suite, including the recovery-chain tests.
3. Source manifest, navigation and integration checks.
4. Vite production build.
5. Post-build artifact audit.
6. Required GLB delivery checks and model-load checks.
7. GitHub Actions production build workflow.
8. GitHub Actions regression workflow.

A skipped, cancelled, stale or unrelated-commit run is not a pass. Do not remove assertions, shrink test globs, bypass integration plugins or soften the final release gate merely to obtain green status.

## 3. Deployment verification

After CI passes:

1. Confirm the Vercel deployment reports Ready, not Error, Canceled or Building.
2. Confirm the deployment's source commit matches the approved commit.
3. Confirm the production alias points to that deployment.
4. Open the production domain in a clean browser session and confirm the expected user-facing release label.
5. Inspect browser console/network failures and all required page routes.
6. Verify that the deployment contains the expected model files and that the runtime actually loads/places the intended models. File presence alone is insufficient.
7. Preserve the previous known-good deployment for rollback.

## 4. Manual acceptance matrix

Run on a current desktop browser and at least one real Android and one real iOS device before making a broad mobile-compatibility claim. Record device model, OS/browser version, viewport, network type and result.

### Public and guest flow

- Home and all primary navigation links open correctly.
- Guest play works without registration.
- Guest progress persists on the same device/browser and the user-facing warning is clear.
- Clearing site data or using private browsing behaves as disclosed.
- Consent and optional-account prompts do not block basic guest use.

### 3D workplace

- Scene loads without uncaught errors or missing critical assets.
- Player can move, turn, run, collide and recover from obstacles.
- Camera look and movement work simultaneously on touch screens.
- Workstation wayfinding points to a reachable approach position.
- Route recalculation responds correctly to route deviation.
- Interaction opens the intended workstation once and can be exited safely.
- No persistent overlay blocks essential touch controls at supported widths/heights.

### Career and simulated service journeys

- Recruitment/application, assessment, practical exercise and result flow complete.
- Training and role readiness are understandable and do not imply real employment.
- Agent shift start, inbound/outbound simulated work, wrap-up and CRM/case recording complete.
- Digital interaction workflows, knowledge search and customer context behave correctly.
- Escalation, supervisor assistance, QA review and customer-promise handling preserve role boundaries.
- Career progression and workforce controls show correct eligibility/permissions and recover from refresh/re-entry.

### Accessibility and responsive behaviour

- Keyboard-only navigation reaches all interactive controls in logical order.
- Focus is visible and trapped/restored appropriately for modal dialogs.
- Labels, names, error messages and status announcements are meaningful.
- Text remains readable at 200% zoom where applicable.
- No unintended horizontal scrolling at 320 CSS px and common mobile widths.
- Touch targets are usable and controls do not overlap the virtual keyboard or device safe areas.
- Reduced motion and contrast preferences are respected where implemented; unsupported criteria are recorded as gaps rather than marked passed.

## 5. Security, privacy and data governance

Before using CALLORIA with real organisational data, complete a separate scoped assessment covering:

- Data inventory, purpose, lawful basis, data controller/processor roles and privacy notices.
- Authentication, authorisation, tenant boundaries and privileged-role review.
- RLS policies and service-role access for every sensitive Supabase table/function.
- Secret storage, rotation, exposure scan and environment separation.
- Input validation, output encoding, rate limits, abuse controls and audit logging.
- Retention, deletion, backup and tested restoration.
- Incident response, notification responsibilities, support ownership and vulnerability disclosure.
- Vendor/subprocessor register, data location and contractual terms.

Do not assert compliance with NDPA, GDPR, ISO 27001 or SOC 2 without an appropriate legal/independent assessment and documented evidence.

## 6. Support and service operations

Before accepting paying customers or institutional deployments, publish and approve:

- Supported browser/device matrix.
- Customer support channel and operating hours.
- Incident severity definitions and escalation owner.
- Maintenance/deployment communication process.
- Availability measurement and any service level that is contractually offered.
- Refund, cancellation and customer complaint handling where payments are introduced.
- Product limitations, accessibility statement and terms/privacy notices.

Do not publish an uptime percentage, response-time commitment, recovery objective or support SLA until it has an owner, measurement method and operational capacity.

## 7. Release decision

The release owner may mark **Commercially Release-Ready** only when every mandatory engineering, deployment, manual acceptance, security/privacy and support gate is supported by evidence on the approved release candidate. Any unresolved critical/high issue blocks certification. Medium/low issues require a documented risk acceptance and remediation owner.

### Evidence record template

| Gate | Evidence URL/file | Commit/deployment | Result | Reviewer | Date | Open issue/owner |
|---|---|---|---|---|---|---|
| Full test suite | | | | | | |
| Source/integration checks | | | | | | |
| Production build/artifact audit | | | | | | |
| Vercel production deployment | | | | | | |
| Desktop acceptance | | | | | | |
| Android acceptance | | | | | | |
| iOS acceptance | | | | | | |
| Accessibility review | | | | | | |
| Security/privacy review | | | | | | |
| Backup/restore test | | | | | | |
| Support readiness | | | | | | |
| Release-owner approval | | | | | | |
