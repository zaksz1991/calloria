# CALLORIA v8.18.1 — Verification

## Local focused checks

The targeted regression suite verifies:
- viewport coordinator is registered after the assessment detector;
- VisualViewport keyboard detection and conservative threshold;
- action-rail measurement and ResizeObserver binding;
- cleanup outside mobile assessment mode;
- sticky action rail consumes the measured keyboard inset;
- question/view scroll clearance consumes the measured rail and keyboard dimensions;
- coordinator does not contain scoring, grading, submission, persistence or network logic;
- CSS brace balance.

## Not verified

- Full repository `npm test` suite.
- Full Vite production build.
- Actual Android Chrome / Samsung Internet / iOS Safari keyboard interactions.
- Physical-device scrolling and orientation changes.
- Live Vercel deployment.

A passing source-level test is not a substitute for browser/device verification.
