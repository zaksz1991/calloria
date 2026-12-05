# Changelog — v8.17.0

## Supervisor Command Centre + Customer Promise Control mobile workflow

### Added
- Responsive Supervisor queue intake, demand profiles and required reason field.
- Mobile triage form layout for both voice and digital queues.
- Mobile escalation metrics/cards and evidence/reassignment form layouts.
- Mobile supervisor shift-handover composer, acceptance/cancellation controls and history.
- Seven-column customer-promise risk portfolio card layout with generated field labels.
- Six-column owner workload/exposure card layout with generated field labels.
- Explicit styling for both risk-portfolio and owner-workload empty states.
- Tablet, landscape, reduced-motion and small-phone adjustments.
- Vite source-contract validator and idempotent stylesheet injection limited to `index.html`.

### Preserved
- Existing simulation and supervisor handlers.
- Queue priority/route changes and audit events.
- Supervisor escalation claim, reassignment and resolution handlers.
- Shift-handover ownership changes only after recipient acceptance.
- Customer promise risk calculations, reason requirements, reviewer rules and callback completion boundaries.
- Existing desktop workspace layouts.

### Carried forward
- v8.16.9 Organisation Administration class-token build-gate correction.
- v8.16.8 Organisation mobile stylesheet.

### Verification
- 27 Node tests passed.
- 128 Chromium browser assertions passed across 9 viewport sizes and two synthetic fixtures.
- CSS parser: 0 errors.
- JavaScript syntax checks passed.
- Full production build and deployment not run.
