# FLOORSHIFT 3D v8.16.6 — Voice Operations Mobile

## Scope

Mobile presentation upgrade for the existing authenticated `voice-console.html` workspace.

## Changes

- Adds a compact navigation toggle for widths up to 760px, with `aria-expanded`, Escape handling, outside-click dismissal and focus restoration.
- Reflows the staff login, provider status, four operational metrics, callback permission form and approved outbound-call form for narrow screens.
- Converts the existing recent-call history table into labelled mobile record cards. The runtime applies labels from the current table headers and reapplies them whenever the original workbench replaces the `tbody` rows.
- Makes callback approval cards and their actions touch-accessible.
- Retains the two-column callback/outbound desktop workspace and full desktop history table.
- Does not implement browser telephony, recording, transcription, hold, transfer, conference, microphone access or dynamic agent selection.
- Does not modify authentication, role/department access, callback consent, supervisor approval, phone-number encryption, idempotency or provider API actions.

## Build gate

The plugin checks the real Voice Console page entry, its required form/history anchors, original stylesheet and existing workbench functions. It confirms the workbench uses the signed-in session access token as a Bearer token and still contains the callback consent and outbound idempotency contracts.

## Package type

Cumulative targeted overlay. Not a full repository replacement.
