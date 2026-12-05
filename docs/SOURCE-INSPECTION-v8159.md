# Source inspection — v8.15.9 Omnichannel Inboxes

Inspected public source paths on the `main` branch:

- `sms-inbox.html`, `email-inbox.html`, `whatsapp-inbox.html`, `live-chat-inbox.html`, `social-inbox.html`
- `js/sms-inbox-workbench.js`, `js/email-inbox-workbench.js`, `js/whatsapp-inbox-workbench.js`, `js/live-chat-inbox-workbench.js`, `js/social-inbox-workbench.js`
- Matching channel stylesheets under `styles/`.

The five pages expose a common staff login and workspace boundary, queue/list element, selected conversation/thread detail, message history, reply form and navigation. Workbenches render list items as buttons and open detail by setting the corresponding detail element's `hidden` property to `false`; the mobile layer observes that existing state rather than replacing data rendering.

The mobile runtime inserts an accessible navigation toggle and a back-to-conversations control. It adds presentational classes to existing panels and changes only the mobile list/detail view. It does not call the channel APIs, alter credentials, edit consent, change provider restrictions, enable blocked replies, or alter routing ownership.

The five channel-specific composer rules remain authoritative: email subject+body, SMS segment counter and STOP suppression, WhatsApp 24-hour/free-form restrictions and consent controls, Live Chat guest-session replies, and Meta social reply-window restrictions.

Source references were inspected through these public URLs:

- `https://raw.githubusercontent.com/zaksz1991/calloria/main/email-inbox.html`
- `https://raw.githubusercontent.com/zaksz1991/calloria/main/sms-inbox.html`
- `https://raw.githubusercontent.com/zaksz1991/calloria/main/whatsapp-inbox.html`
- `https://raw.githubusercontent.com/zaksz1991/calloria/main/live-chat-inbox.html`
- `https://raw.githubusercontent.com/zaksz1991/calloria/main/social-inbox.html`
- Matching `js/*-inbox-workbench.js` files and `styles/*-inbox.css` files.

