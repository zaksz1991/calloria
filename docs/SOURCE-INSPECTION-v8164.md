# Source inspection — v8.16.4

Sources inspected at repository commit `984beda` (the commit shown in the supplied Vercel deployment log):

- `customer-care.html`: public Customer Care shell, products portfolio, assistant, prompt chips, conversation log, status area, support-case actions, private status lookup, consented case dialog and enquiry composer.
- `styles/customer-care.css`: existing responsive breakpoint at 740px, mobile column layout, platform cards, conversation, composer, case lookup and dialog styles.
- `js/customer-care-workbench.js`: original enquiry flow calls `askCustomerCare`, locally redacts messages, filters knowledge links to trusted RuffNeck hosts, opens the existing native case dialog, updates optional contact visibility, validates consented case payloads, invokes `calloria-case-desk`, and handles private status lookup.
- `js/customer-care-engine.js`: guest Customer Care platform catalogue, sensitive-message redaction, response validation and Edge Function invocation.
- `js/case-desk-engine.js`: case description redaction, consent validation, private lookup credential format, case-create response validation and public status normalization.
- `vite.config.js`: Rollup entry key `customerCare` points to `customer-care.html`; Customer Care mobile plugin registered after Operations Intelligence.

Reference URLs:

- https://github.com/zaksz1991/calloria/blob/984beda/customer-care.html
- https://github.com/zaksz1991/calloria/blob/984beda/styles/customer-care.css
- https://github.com/zaksz1991/calloria/blob/984beda/js/customer-care-workbench.js
- https://github.com/zaksz1991/calloria/blob/984beda/js/customer-care-engine.js
- https://github.com/zaksz1991/calloria/blob/984beda/js/case-desk-engine.js
- https://github.com/zaksz1991/calloria/blob/984beda/vite.config.js

No original workbench or engine code is replaced by this package.
