# Organisation administration mobile acceptance — v8.16.8

## Phone requirements
- Organisation summary uses two readable columns without extending page width.
- Organisation, people, policy, role matrix and audit panels stack vertically.
- Staff directory records wrap and keep actions reachable.
- Organisation creation, invitation and policy controls stack in one column.
- Input/select/textarea controls are at least 44px tall and use 16px text on phones.
- The role permission matrix becomes per-role cards with visible labels for Organisation, Members, Cases, Reports and Audit.
- Audit timestamps and details wrap instead of forcing a wide table.
- Cloud tenant banners and pending invitations remain within the viewport.
- All labels, values, forms and security notices remain in the normal document flow; no fixed overlay obscures controls.

## Desktop requirements
- The original organisation two-column panel layout remains governed by the existing global desktop rules.
- The original role matrix remains a table with its minimum-width desktop layout.

## Integrity requirements
- No `js/main.js` or authentication logic change.
- No local demo mode promoted to production security; its explicit security disclaimer remains visible.
- No change to cloud role-check functions, Supabase requests or tenant policy logic.
