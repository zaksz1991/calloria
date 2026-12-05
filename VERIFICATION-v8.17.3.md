# Verification — v8.17.3 Final CI Contract Guard

## Executed in this environment

Runtime: Node.js v22.16.0.

| Check | Result |
|---|---:|
| Fixture: valid package + runner + both workflow contracts | PASS |
| Reject: npm test command drift | PASS |
| Reject: missing diagnostic runner | PASS |
| Reject: missing always-upload behavior | PASS |
| Reject: one production workflow bypasses diagnostic runner | PASS |
| New Node regression tests | 5 passed, 0 failed |
| `node --check` preflight module | PASS |
| `node --check` regression test | PASS |
| ZIP integrity | PASS |

## What the tests prove

The updated preflight accepts a correctly aligned fixture and rejects the four tested classes of CI contract drift. Tests run the replacement preflight in isolated temporary directories; they do not modify the caller's repository.

## Not run / not claimed

- Full CALLORIA repository test suite.
- Full Vite production build or post-build artifact audit.
- GitHub Actions execution on the user's repository.
- Vercel deployment or production rollback checks.
- Live Supabase, telephony, staff-authenticated or customer workflows.
- Physical Android/iPhone acceptance.

This package closes a test/diagnostics contract gap. It is not a production-completion certificate.
