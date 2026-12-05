# CALLORIA v8.18.2 — Assessment Interaction Feedback

## Purpose

Make recruitment and aptitude assessments easier to follow with assistive technology and clearer when an answer is selected or a validation message prevents progression.

## Changes

- Reuses CALLORIA's existing polite accessibility status region (`#calloriaA11yLive`).
- Announces radio and checkbox selections using their visible label text.
- Announces custom ARIA radio selections after the control's own click handler updates its checked state.
- Announces identifiable question changes when the existing assessment view advances.
- When an identifiable question remains after Next / Continue / Submit, announces visible validation text or a neutral fallback instruction.
- Keeps the feature gated by the existing `calloria-mobile-assessment-ready` state and avoids immersive gameplay.
- Retains the v8.17.6 mobile navigation, v8.17.7 assessment layout, v8.17.8 accessibility layer, v8.17.9 CSS-import correction and v8.18.1 virtual-keyboard viewport coordination.

## Boundaries

This is a presentation and assistive-feedback enhancement. It does not set answers, auto-advance questions, calculate scores, submit applications, persist answers, make network requests or change recruitment decisions.
