# Verification — CALLORIA v8.18.8

## Automated checks completed

| Check | Result |
|---|---:|
| Cumulative Node regression tests | 121 passed, 0 failed |
| JavaScript / MJS syntax checks | 27 files passed |
| Relative local imports | 24 checked, 0 missing |
| Stylesheet brace integrity | 7 files checked, 0 issues |
| HTML IDs | 35 IDs, 0 duplicates |
| Release marker | v8.18.8 |
| ZIP integrity | Passed after packaging |

## Focus-specific coverage

- Detects focus leaving the modal.
- Accepts in-dialog focus and rejects background focus.
- Filters disabled and hidden controls.
- Filters descendants under `aria-hidden`, `inert` and `[hidden]` ancestors.
- Filters negative-tabindex and CSS-hidden controls.
- Preserves a valid remembered focus target.
- Falls back to the first eligible dialog control when the remembered target becomes stale.
- Falls back to the dialog itself when no descendant can receive focus.
- Confirms the runtime guard uses recursion protection and the shared focusable-element collector.

## Not run / not claimed

- Full CALLORIA Vite production build.
- Full application end-to-end tests or browser rendering.
- NVDA, JAWS, VoiceOver or TalkBack validation.
- Physical Android / iOS testing.
- Live production deployment.

The package is a cumulative overlay, not the complete CALLORIA repository. Its focused results must not be presented as a full product release certification.
