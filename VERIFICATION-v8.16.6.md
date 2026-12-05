# Verification — FLOORSHIFT 3D v8.16.6

## Results

| Verification | Result |
|---|---:|
| Node plugin/integration regression tests | 12 passed, 0 failed |
| Chromium responsive fixture assertions | 183 passed, 0 failed |
| Viewport profiles | 9 |
| JavaScript syntax checks | Passed |
| CSS parser errors | 0 |
| ZIP integrity | Passed |

## Browser viewport profiles

- 320×740
- 360×800
- 390×844
- 430×932
- 844×390 landscape
- 768×1024 tablet
- 1024×768 desktop
- 1280×800 desktop
- 1920×1080 desktop

## Covered behavior

- Phone navigation starts closed, opens, closes by Escape, restores focus, closes after a link selection and closes after outside click.
- Login and authenticated-workspace views remain within the viewport.
- Phone metrics render as two columns; the desktop view restores four columns.
- Callback request and approved outbound forms stack into one column on phones.
- Consent confirmation text remains inside the panel.
- Callback action buttons remain reachable and touch-sized on phones.
- Call-history cells receive accessible labels derived from the table header.
- Labels are reapplied when a simulated refresh replaces the call-history body.
- Mobile call history becomes vertically stacked cards; desktop retains the table header and normal table layout.
- No document-level horizontal overflow was detected in the tested fixtures.

## Scope and limitations

The Chromium tests use a synthetic fixture reproducing the inspected Voice Console markup and the relevant original CSS structure. They do not sign in to Supabase or place calls.

Not performed:

- Full Vite build against the complete repository and installed dependencies.
- GitHub Actions or Vercel deployment.
- Live Supabase authentication, role checks, Edge Function or provider API testing.
- Actual inbound call delivery or outbound callback execution.
- Physical Android/iPhone testing or provider handset testing.

The Voice Console's original operational boundaries remain: it is not a browser softphone; browser microphone, recording, transcription, hold, transfer, conference and dynamic agent selection are not enabled by this release.
