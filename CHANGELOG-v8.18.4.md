# CALLORIA v8.18.4 — Searchable Mobile Navigation

## Summary
Adds a searchable destination finder to the existing mobile **More** navigation sheet. This targets the navigation usability goal without changing the established five-item bottom dock or the 17 underlying destination identifiers.

## Changes
- Adds a labelled search field above the existing grouped secondary destinations.
- Matches destination identifiers, accessible labels and visible text with case-insensitive, accent-insensitive partial matching.
- Hides non-matching items and empty group headings without reordering destinations.
- Announces the current match count and a clear no-results message through a polite status region.
- Keeps the existing More-sheet Escape handling and focus trap; hidden results are excluded from the Tab sequence.
- Clears the query whenever the More sheet is opened so each visit starts with the complete list.

## Compatibility
- Retains all five primary destinations and all 12 secondary destinations.
- Does not alter application routing, access permissions, workspace content, customer records or the desktop sidebar.
- No dependencies, server endpoints, database migrations, secrets or environment variables are added.

## Verification boundary
The focused package tests and static checks validate search logic, markup contracts and route preservation. They do not replace complete application build, browser interaction, assistive technology, mobile device or production deployment testing.
