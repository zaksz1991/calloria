# Verification — CALLORIA v8.19.4

## Automated checks

Results are recorded in `TEST-RESULTS-v8.19.4.txt`, `TEST-RESULTS-CUMULATIVE-v8.19.4.txt`, `SYNTAX-RESULTS-v8.19.4.txt` and `STATIC-RESULTS-v8.19.4.txt`.

| Check | Result |
|---|---:|
| New v8.19.4 focused tests | 16 passed, 0 failed |
| Cumulative overlay tests | 210 passed, 0 failed |
| JavaScript/MJS syntax | 47 checked, 0 failed |
| Relative module imports | 39 checked, 0 missing |
| HTML IDs | 35 unique, 0 duplicates |
| CSS structural balance | 12 files passed |
| Source anchors | 8 matched exactly once |
| Transformed renderer syntax | Passed |

Checks include:

- Pointer-owner state tests: empty owner, same-pointer continuation, second-pointer rejection, different movement/look pointers, owner-only release and pointer ID zero.
- Production-world transform tests: source-anchor counts, idempotence, pointer-move ownership gate, pointer-release ownership gate, focus/visibility/immersive reset and preservation of v8.19.3 sensitivity integration.
- Registered plugin target and transform-order checks.
- Node syntax check of the complete transformed `production-world.js` fixture.
- Existing cumulative v8.17.6–v8.19.3 overlay regression tests.
- Local relative-import and HTML structure checks, and ZIP integrity.

## Not verified

- The full production repository's `npm test`, `npm run check` and Vite build after the new Vite plugin is registered.
- Real Android/iOS multi-touch testing in Safari/Chrome.
- Physical-device camera feel, frame rate, touch latency or WebGL rendering.
- Live Vercel production deployment.

All claims are limited to the source fixture and packaged tests. This release is a source overlay, not proof of production deployment.
