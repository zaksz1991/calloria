# Verification — CALLORIA v8.18.4

## Package workspace checks

- Node.js regression suite: **74 passed, 0 failed** (`node --test tests/*.test.mjs`).
- JavaScript/MJS syntax: **19 files passed** using `node --check`.
- Main HTML IDs: **35 unique, 0 duplicates**.
- Navigation routes: **17 unique identifiers retained** (five primary + twelve More-sheet destinations).
- Packaged CSS brace sanity: passed.
- New navigation module imports: **4 / 4 resolved**.
- ZIP integrity: checked after archive creation.

## Feature tests

- Case-, accent- and punctuation-insensitive query normalization.
- Search by route identifier, visible label and accessible name.
- Partial and multi-word matching.
- No-results and result-count status wording.
- Search UI and polite status-region source contract.
- Filter scope limited to the More sheet.
- Hidden destinations and hidden groups excluded from the keyboard Tab sequence.
- All 17 route identifiers and the release label retained.
- Mobile-only CSS and forced-colour focus treatment.

## Not performed

- Full CALLORIA repository test suite.
- Full Vite production build.
- Real-browser functional testing of the More dialog.
- Physical Android / iOS device testing.
- Hands-on TalkBack / VoiceOver testing.
- Live Vercel deployment verification.

## Interpretation

The 74 passing tests validate the packaged helper functions and static integration contracts. They do not certify the complete application or production deployment. Verify the More sheet on a real mobile browser after merging the overlay.
