# CALLORIA v8.18.7 — Mobile Navigation Modal Isolation

## Fixed

The mobile More destinations sheet already declared `role="dialog"` and `aria-modal="true"`, but the application shell and mobile dock remained exposed to background keyboard / assistive-technology interaction. The sheet also relied on the visual backdrop without explicitly locking document scrolling.

## Changes

- Added a reversible background-isolation helper using `inert` and `aria-hidden`.
- Isolated the actual `.app-shell.calloria-shell`, skip link, mobile dock and toast host while the sheet is open.
- Restored each target's previous `inert` and `aria-hidden` state exactly when the sheet closes.
- Made restoration idempotent and restored background state before returning focus to the trigger.
- Locked document scrolling during the open dialog while retaining vertical scroll within the sheet.
- Added reduced-motion handling for modal transitions / scrolling.
- Advanced the visible application release marker to v8.18.7.

## Preserved

- All 17 existing navigation route identifiers.
- Desktop sidebar and existing route handlers.
- Mobile five-destination dock, searchable More sheet, permission sync and live inventory updates.
- Recruitment assessment behaviour, scoring, persistence and gameplay logic.
- No new dependency, API, database migration, secret, backend integration or 3D asset.

## Verification boundary

The cumulative package test suite, JavaScript syntax, local module references, HTML ID uniqueness, CSS structure and ZIP integrity were checked in the package workspace. A full application build, browser-based assistive-technology session, physical-device testing and production deployment are not claimed.
