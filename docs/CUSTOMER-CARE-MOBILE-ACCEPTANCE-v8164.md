# Customer Care mobile acceptance — v8.16.4

## Phone layout

- Default phone view opens the assistant rather than putting the product directory before the chat.
- Header links remain accessible from a compact menu; Escape closes it and returns focus to the menu button.
- Product directory and privacy detail are accessible as a separate view and have a clear return path.
- Prompt chips use a two-column touch layout.
- Message content wraps without widening the page.
- The enquiry textarea uses 16px type and remains reachable with the send action.

## Support cases

- Mobile shortcuts call the existing case-open and case-track controls; they do not duplicate case business logic.
- Case tracking expands the original private lookup panel and focuses its reference field.
- Case dialog fits the visible viewport and scrolls internally.
- Optional contact information remains hidden when follow-up method is `none`; selecting email or phone reveals the corresponding field.
- Consent statement is visible in the dialog's scroll flow.
- Submit action is reachable by scrolling the dialog.
- Private case access-code behavior remains unchanged.

## Desktop

- Product panel and assistant remain side-by-side.
- Mobile-only controls remain hidden.

## Privacy / behavior invariants

- No change to guest access, local message redaction, trusted link filtering, Supabase invocation, consent enforcement, case payload validation, private token lookup or original workbench event handlers.
