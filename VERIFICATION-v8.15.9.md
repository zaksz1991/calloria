# Verification report — FLOORSHIFT 3D v8.15.9

## Release scope

A targeted responsive layer for the existing CALLORIA staff inbox pages:

- SMS (`sms-inbox.html`)
- Email (`email-inbox.html`)
- WhatsApp (`whatsapp-inbox.html`)
- Website Live Chat (`live-chat-inbox.html`)
- Social (`social-inbox.html`)

The change adds a compact staff navigation control and a mobile queue/detail view. It observes the existing workbenches' selected-detail `hidden` state. It does not replace the workbench data rendering, Supabase authentication, routing claim, consent, provider delivery, or reply eligibility logic.

## Automated results

| Check | Result |
|---|---:|
| Node plugin / integration regression tests | 19 passed, 0 failed |
| Chromium responsive fixture checks | 40 passed, 0 failed |
| Inbox pages represented | 5 |
| Viewports per inbox | 8 |
| CSS parser errors | 0 |
| JavaScript syntax checks | 3 files passed |

Responsive test sizes: 320×740, 360×800, 390×844, 430×932, 844×390, 768×1024, 1024×768 and 1280×800.

The browser suite checks initial list visibility, detail-view switching, mobile navigation open/close, Escape handling, focus restoration, Back to conversations, reply field and send-button reachability, desktop two-panel visibility, and horizontal document overflow.

## Source review

The current public `main` branch HTML and channel workbench sources were inspected. The plugin's static page and workbench contracts were compared with those sources. In particular, the WhatsApp detail panel becomes visible inside `renderSelected(result)`, after the conversation API response; the runtime observes that existing `hidden` attribute change rather than assuming it happens synchronously on click.

The Node tests execute against a synthetic plugin-project fixture. The Chromium suite uses production-shaped synthetic HTML and a small base-style harness plus the new v8.15.9 stylesheet. They are not full tests against the deployed application's CSS, authenticated data, or provider APIs.

## Not performed

- Full `npm install` / `npm run build` against the complete repository.
- GitHub Actions or Vercel deployment.
- Live authenticated staff testing against Supabase.
- Real SMS, Resend email, Meta WhatsApp, website chat, Instagram or Facebook message delivery.
- Physical Android or iPhone testing.

No deployment or live provider operation is claimed by this release. A passing fixture suite does not establish that all pages are production-ready or that a live provider is configured.

## Archive boundary

This is a cumulative targeted overlay, not a full repository replacement. It assumes the previous v8.15.x layers are already present. Keep all unlisted project files, assets, GLB models, `.git`, Supabase migrations/functions, environment files and Vercel settings.
