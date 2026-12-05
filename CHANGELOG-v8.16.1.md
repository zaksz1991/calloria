# FLOORSHIFT 3D v8.16.1 — Support Router Mobile Journey

## Scope

Adds an entry-scoped mobile presentation layer to the public guest Support Router. It does not change the support routing endpoint, request rules, encryption, sensitive-data redaction, consent requirement, no-contact-details model, or private one-time-code status verification.

## Changes

- Public navigation collapses into an accessible Menu/Close control with Escape, outside-click dismissal and focus restoration.
- A two-action mobile shortcut lets guests jump directly to request submission or private status tracking.
- Product/platform selector becomes a compact two-column card grid on phones, with clear pressed states and keyboard focus restoration after the original renderer replaces the buttons.
- Request category, language, subject and summary controls use phone-appropriate single-column sizing and 16px input text to prevent mobile browser zoom.
- Consent statement and checkbox are given a readable two-column layout and practical touch target.
- Self-service guidance and privacy/safety notice stack cleanly on phones.
- Private status tracking fields and generated one-time access code are sized for narrow screens; long codes wrap without widening the page.
- Tablet and desktop layouts retain the original wide form + side information structure.

## Boundaries

The existing workbench still validates and submits through `calloria-contact-routing`; `routing-engine.js` remains the authority for supported intent/language/platforms and sensitive-data redaction. The guest form still does not collect contact details. The private tracking code remains one-time and is not persisted in plain form.
