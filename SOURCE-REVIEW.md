# Source Review — CALLORIA v8.18.3

## Baseline

Built cumulatively from the local v8.18.2 enhancement package. Its root page shell, navigation, mobile assessment styling, accessibility styling, viewport coordinator, interaction announcer and previous tests are retained.

## New implementation

`js/calloria-assessment-focus-v8183.js` observes the existing assessment-ready state and the `.calloria-assessment-question` elements. It records a pending transition only for native keyboard/assistive activation of the existing advance control. When the identifiable current question changes, focus moves to its heading (or the question container if no heading exists).

`js/calloria-assessment-focus-core-v8183.mjs` provides deterministic signature and transition checks, independently covered by tests.

The existing v8.18.2 interaction announcer checks the pending keyboard-advance marker and suppresses only the duplicate question live message during the focus-transfer window, including the existing delayed announcement check; it still announces validation failures when the question does not change.

## Preserved boundaries

- No change to assessment scoring, threshold, attempt count, offer logic or answer persistence.
- No pointer/touch event interception.
- No `preventDefault`, propagation suppression, network request or storage access.
- No application API, provider, database, Supabase or environment changes.
- No change to CRM, operations engines or 3D gameplay.

## Limitation

Tests cover pure transition rules and source integration contracts. They do not replace real keyboard, TalkBack/VoiceOver, phone, full application or production build testing.
