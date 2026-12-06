# Changelog

## v8.20.28 — Unity voice roleplay

- Added a dedicated Voice Roleplay Booth at Unity station 12.
- Added a four-turn synthetic inbound customer scenario for account access and course-payment enquiries.
- Added optional browser speech synthesis for customer prompts and explicitly user-initiated speech recognition for employee responses.
- Added transcript review/editing and text/mobile-keyboard fallbacks.
- Added a WebGL `.jslib` voice adapter and a browser runtime loaded before the Unity host.
- Extended the allow-listed practice-result bridge and supplementary OJT-history display for `voice-inbound-roleplay-v1`.
- Updated Unity build metadata to product version `8.20.28`.
- Added tests for microphone consent, browser voice fallback, transcript handling, teardown, station routing and authority boundaries.

### Not included / not claimed

- No compiled Unity Web player is included.
- No audio or transcript persistence is implemented.
- No live telephony, CRM, production QA, required OJT completion, trainer sign-off or certification is created.
- No Unity Editor compile, physical-device voice test, full CALLORIA regression run or Vercel deployment was performed.
