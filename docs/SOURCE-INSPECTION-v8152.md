# v8.15.2 source inspection and change boundary

Repository inspected: `https://github.com/zaksz1991/calloria` (`main`) on 5 December 2026.

## Case Desk files inspected

- `case-desk.html`
- `styles/case-desk.css`
- `js/case-desk-workbench.js`

Observed DOM contract:

- Header/navigation: `.desk-header`, `.desk-brand`, `nav`, `#sign-out`.
- Queue controls: `.desk-title-row`, `.queue-toolbar`, `#status-filter`, `#case-search`, `#queue-count`.
- Queue/detail: `.desk-grid`, `.queue-panel`, `#case-list`, `.case-card`, `#case-detail-panel`.
- Handling: `.detail-header`, `.case-description`, `.private-contact`, `.timeline`, `.case-editor`, `.editor-row`.
- Original layout: two-column list/detail grid; original CSS stacks it below 900px and makes the queue list scrollable, but the selected detail still follows the list vertically.
- Workbench behaviour: queue selection redraws the detail panel and handler form; save invokes the existing `calloria-case-desk` server function.

## Customer 360 files inspected

- `customer-360.html`
- `styles/customer-360.css`
- `js/customer-360-workbench.js`

Observed DOM contract:

- Header/navigation: `.crm-header`, `.brand`, `nav`, `#sign-out`.
- Search/profile layout: `.crm-grid`, `.sidebar-card`, `.search-form`, `#search-results`, `.result-card`, `.profile-card`, `#profile-content`.
- Profile sections: `.profile-heading`, `.profile-columns`, `.subcard`, `.detail-list`, `.consent-list`, `.identity-list`, `.timeline-list`, `.recommendation-list`.
- Dialogs: `#new-contact-dialog`, `#identity-dialog`, `#verify-identity-dialog`, `#interaction-dialog`, each using `.modal-form`.
- Original layout: two-column CRM search/profile at desktop, one-column sections below 900px; the selected record did not switch to a focused phone view.
- Workbench behaviour: the profile is revealed by changing `#profile-content.hidden`; existing handlers use the `calloria-customer-360` Supabase function and engine validations/consent rules.

## Change boundary

The new runtime adds page navigation controls and observes DOM visibility/selection changes. The new stylesheet changes only responsive presentation. Neither existing workbench JavaScript file nor either production HTML file is edited. No Supabase request, auth, RLS, consent, staff-role, case-update or CRM validation path is replaced.
