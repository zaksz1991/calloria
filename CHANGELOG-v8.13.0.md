# FLOORSHIFT 3D / CALLORIA v8.13.0 — Shift Work Evidence Ledger

## Purpose

Add a compact player-facing shift evidence panel that connects completed simulated agent work to a chronological, privacy-filtered report. Recruitment remains the employment entry gate. The ledger is only activated by an actual shift-start event and records outcomes from existing inbound, outbound and digital operations.

## Added

- A local shift evidence ledger for inbound voice connections, inbound case saves, outbound attempts/case saves, digital case saves and shift closure.
- Channel-separated workload counts, resolved and escalated outcomes, callbacks, quality-review flags, critical-breach counts and average QA where a QA score exists.
- A small collapsible in-game report panel with recent activity and JSON export.
- Event deduplication and a bounded 60-event timeline for the current shift.
- An allow-list data model. It does not persist customer names, phone numbers, message transcripts, free-text notes, or raw case/contact references.
- Automated engine, build-plugin and Node-runtime regression tests.

## Carried forward

This package includes the v8.12.4 Node runtime alignment changes because the currently inspected public `main` branch still has a Node 24 selection in the production regression workflow even though `.nvmrc`, `package.json` and the install preflight require Node 22.

## Not changed

- Recruitment, candidate assessments, employment offers or promotion rules.
- Call routing, service decisions, QA scoring, bonus/experience awards or contact status transitions.
- Supabase tables, migrations, Edge Functions, secrets or Vercel environment variables.
- External telephone, PBX, speech, email, live-chat or social providers.
- Multiplayer or multi-organisation administration.

## Simulation boundary

The report reflects the latest shift in the player's browser only; starting another shift replaces the previous report. It is not an official employment record, payroll record, live enterprise workforce feed or external-provider report. The ledger does not award career points or alter promotion eligibility.
