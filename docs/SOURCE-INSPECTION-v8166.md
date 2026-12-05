# Source Inspection — v8.16.6 Voice Operations

Inspected public repository sources:

- `voice-console.html`
- `styles/voice-console.css`
- `js/voice-console-workbench.js`
- `vite.config.js`

## Existing HTML anchors

The page provides `.voice-shell`, `.topbar`, `.brand-lockup`, `.top-links`, `#login-panel`, `#workspace`, `#login-form`, `.page-heading`, `.provider-state`, `.metric-grid`, `.content-grid`, `#callback-request-form`, `#outbound-form`, `#callback-list`, `#call-history`, `.table-wrap` and `#global-status`.

The page is already part of the `voiceConsole` Rollup input.

## Existing workbench behavior preserved

The current `js/voice-console-workbench.js`:

- Authenticates through Supabase password sign-in and restores the persisted session.
- Sends Voice Edge Function requests with `Authorization: Bearer ${session.access_token}`.
- Reads the permitted staff scope and provider configuration.
- Refreshes provider call records and callback approvals every 12 seconds while authenticated.
- Creates customer callback requests with permission type, timestamp, evidence reference and customer confirmation.
- Enforces supervisor approval/rejection through the existing `decide_callback` action.
- Starts outbound calls only using a supervisor-approved callback reference and the original idempotency key stored in session storage.
- Renders masked call-history fields into the existing `#call-history` tbody.

## Runtime behavior added

The new public runtime creates one navigation toggle, implements accessible open/close state, Escape focus restoration, outside-click dismissal and closes after navigation selection. It reads the existing call-history table headings and copies those values into `data-label` attributes on each dynamically rendered cell. A MutationObserver reapplies the labels whenever the original workbench replaces the table rows.

It does not send requests, read phone numbers from the workbench, change callback records, modify session state or invoke the provider.

## Original Voice Operations boundaries retained

The existing page describes configured on-call handset routing, supervisor-approved callbacks, no cold dialing, recording disabled, caller-number masking, and no browser softphone, microphone, hold, transfer or conference capability. This mobile layer does not extend those operational capabilities.
