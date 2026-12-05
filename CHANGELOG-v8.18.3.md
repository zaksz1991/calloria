# CALLORIA v8.18.3 — Assessment Keyboard Focus Management

## Change

When a candidate advances to a different assessment question using a keyboard or assistive-technology activation, focus now moves to the new question heading. This keeps keyboard users oriented and prevents focus from remaining on a Next button whose context has changed.

## Behaviour

- Applies only while the existing assessment-ready state is active.
- Detects keyboard/assistive activation through the native click event detail.
- Transfers focus only when a different, identifiable question becomes current.
- Uses `tabindex=-1`, so the heading can receive programmatic focus without becoming an extra Tab stop.
- Scrolls the question into the nearest visible position.
- Avoids duplicate live-region announcements when the new heading itself receives focus.
- Does not change pointer/touch navigation, answers, scoring, pass thresholds, attempts, submission, persistence or routing.
- Clears pending focus state when assessment mode ends or the question does not change.

## Compatibility

Cumulative with v8.17.6–v8.18.2 mobile navigation, mobile assessment layout, accessibility, keyboard viewport coordination and interaction feedback. No new dependency, API, storage key, database migration, Edge Function or environment variable.
