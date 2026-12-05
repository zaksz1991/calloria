# Supervisor + Promise Control — Mobile Acceptance v8.17.0

## Supervisor Command Centre

- 10 summary metrics flow into two columns on phones.
- Queue intake status and demand-profile controls stack into a single column.
- Reason input spans the available width and remains touch-sized.
- Voice and digital intake metrics display as two-column cards.
- Voice and digital triage forms reflow to two columns; long customer/reason fields span the full row.
- Save, mode, claim, resolution, reassign and handover controls retain usable touch heights.
- Escalation status, reason, owner, evidence and decision details wrap without document-level horizontal scrolling.
- Handover composition and action forms stack on phones; history remains accessible and scrollable.

## Customer Promise Control

- Six KPI cards use two columns at phone widths, including narrow 320px screens.
- Seven-column promise risk portfolio becomes a sequence of cards; each cell displays its field label.
- Six-column owner workload table also becomes labelled cards; no owner metrics are clipped into an unreadable single row.
- Portfolio and owner workload tables handle populated rows and colspan empty states.
- Promise actions stack into comfortable touch controls on narrow phones.
- Supervisor recovery inputs and evidence textarea stack vertically.
- Existing table layout is restored at desktop widths; table content remains in its original semantic structure.

## Responsive targets tested

320×740, 360×800, 375×812, 390×844, 430×932, 844×390 landscape, 768×1024 tablet, 1024×768 and 1280×800.

## Non-functional boundaries

The upgrade must not modify intake arrivals, demand profiles, triage priorities/routes, audit events, escalation ownership, evidence requirements, handover acceptance, promise risk calculations, callback completion, authentication, saved records or backend requests. Those functions remain owned by the original application.
