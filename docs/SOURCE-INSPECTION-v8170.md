# Production Source Inspection — v8.17.0

Inspection target: public `main` branch of `https://github.com/zaksz1991/calloria`.

## Core page and views

- `index.html` contains the Supervisor navigation destination (`data-view="supervisor"`) and Customer Promise Control destination (`data-view="promiseControl"`) in the global application sidebar. The shared view mount is `#viewRoot`.
- `js/main.js` defines `renderSupervisor()` and `renderPromiseControl()`.

## Supervisor renderer

`renderSupervisor()` builds the live supervisor operations interface:

- Ten operational summary cards.
- Queue intake status and demand-profile controls, including the required supervisor change-reason input.
- Separate voice and digital queue-triage forms, each with priority, route, reason and save action.
- Customer emotion watch.
- Supervisor escalation desk with ownership, claim, response and resolution controls.
- Shift handover composition, pending acceptance/cancellation records and history.
- Escalated-case view and supervisor audit trail.

The mobile CSS relies on existing renderer classes and actions; it does not replace handlers or generate new simulated queue data.

## Customer Promise Control renderer

`renderPromiseControl()` builds:

- Six portfolio metrics.
- A seven-column customer-promise risk table: customer/reference, owner/team, promised outcome, due time, risk, callback task and actions.
- A six-column owner workload/exposure table: owner, open, critical, due, at-risk and missing-task counts.
- Promise operating rules and supervisor recovery/escalation forms.

The original stylesheet sets a 1120px minimum width on the promise portfolio table. The v8.17.0 mobile stylesheet converts both dense tables into labelled card records on phones. It also handles colspan empty-state rows separately so a no-records message is not given misleading column labels.

## Source references inspected

- `index.html`: https://raw.githubusercontent.com/zaksz1991/calloria/main/index.html — navigation and shared application view mount.
- `js/main.js`: https://raw.githubusercontent.com/zaksz1991/calloria/main/js/main.js — `renderSupervisor()` around lines 1360–1427; `renderPromiseControl()` around lines 1593–1623; supervisor triage markup around lines 1389–1390; escalation/reassignment cards around lines 1305–1308; handover forms and records around lines 1318–1320 and 1401–1424.
- `styles.css`: https://raw.githubusercontent.com/zaksz1991/calloria/main/styles.css — supervisor control and triage rules around lines 416–445; promise table baseline around lines 599–627; handover layout around lines 699–726.

This is a source inspection report, not a claim that the production app was built or deployed from this package.
