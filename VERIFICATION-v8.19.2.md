# CALLORIA v8.19.2 — Verification Report

## Automated tests

- Focused v8.19.2 D-pad tests: **12 passed, 0 failed**.
- Cumulative packaged overlay tests: **181 passed, 0 failed**.

## Static checks

- JavaScript/MJS syntax: **38 files passed**.
- Relative local imports: **19 checked, 0 missing**.
- HTML IDs: **35 total, 35 unique, 0 duplicates**.
- Root CSS files: **11 checked, 0 unbalanced blocks**.
- New stylesheet link: present exactly once.
- New runtime script: present exactly once and loaded after gameplay layout recovery.
- Existing 17 navigation destinations retained by the cumulative regression suite.
- ZIP integrity: passed after packaging.

## Functional contracts covered by tests

- Direction-to-WASD mapping.
- Independent simultaneous pointer ownership.
- Diagonal key handling.
- Correct release and reassignment semantics.
- Bounded assistive click pulses and repeat-pulse extension.
- A pulse cannot release a direction still owned by a pointer.
- Global release clears held movement keys and timers.
- Unsupported keys and post-disposal input are rejected.
- HTML/runtime/CSS integration markers are present.

## Not verified

- Full application Vite production build.
- Browser-based WebGL in-game test.
- Android and iOS physical-device pointer/touch behaviour.
- TalkBack, VoiceOver and switch-control testing.
- Production deployment.

The Node regression tests validate deterministic input-state logic and integration contracts. They do not prove the actual live game or device behaviour has been deployed.
