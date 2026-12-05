# CALLORIA v8.18.6 — Mobile Navigation Empty-State Repair

## Summary

The mobile More menu now displays a visible empty-state message when a search query returns no destinations. It also returns keyboard focus to the search input if a live inventory/filter update hides the destination that currently has focus.

## Defect corrected

The v8.18.5 runtime hid the empty-state message using `groups.length > 0`. The group elements remain in the DOM when all of their destination buttons are filtered out, so a zero-match search could leave the user with a blank results area even though the live search status announced that no destinations matched.

## Changes

- Added `js/calloria-navigation-search-state-core-v8186.mjs` with pure, deterministic empty-state and focus-recovery decisions.
- Changed the mobile navigation runtime to base empty-state visibility on the actual number of matched destinations, not the number of group containers.
- Shows `No workspaces match your search.` when a non-empty query has zero matches.
- Shows the existing inventory empty-state wording when there are no secondary workspaces to display.
- Returns focus to the search input if a live filter update hides the focused destination.
- Added an explicit `[hidden]` CSS rule and forced-colour-compatible empty-state styling.
- Advanced the visible release marker to v8.18.6.

## Preserved

- All 17 current navigation route identifiers.
- Existing five-item mobile dock, More groups, search matching and live result-count announcement.
- Desktop navigation as the source of truth.
- Recruitment, scoring, gameplay, CRM, workforce, permissions, data persistence and Supabase behaviour.

No new dependency, endpoint, database migration, environment variable, credential or external request is introduced.
