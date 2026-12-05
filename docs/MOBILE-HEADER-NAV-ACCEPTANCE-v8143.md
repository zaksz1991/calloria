# v8.14.3 — Cross-page mobile header navigation acceptance

## Source-derived defect

The shared mobile runtime enhances any `header nav`, `.topnav`, `.header-meta`, and related elements by setting `data-calloria-mobile-menu="true"` and injecting a hamburger button. The prior shared CSS only applied drawer styling to a named list of classes. Plain `nav` elements (Case Desk and Customer 360) therefore received a hamburger but did not receive the hidden/fixed drawer treatment. Customer Care uses a `div.header-meta`, not a `nav`, so it needs the same generic contract.

## Routes covered by this repair

| Route | Actual header structure | Expected phone behaviour |
|---|---|---|
| `/agent-desk.html` | `header.topbar > nav.topnav` | Compact header; links move into drawer |
| `/case-desk.html` | `header.desk-header > nav` | Compact header; plain nav moves into drawer |
| `/customer-360.html` | `header.crm-header > nav` | Compact header; plain nav moves into drawer |
| `/customer-care.html` | `header.care-header > .header-meta` | Compact header; metadata links move into drawer |
| `/performance.html` | `header.perf-topbar > nav.perf-nav` | Existing nav drawer contract remains functional |
| `/workforce.html` | `header.wfm-topbar > nav.wfm-nav` | Existing nav drawer contract remains functional |
| `/voice-simulator.html` | `header.topbar > nav.topnav` | Existing nav drawer contract remains functional |

## Manual acceptance sequence

For each route above, test 320, 360, 390 and 430 CSS-pixel portrait widths and repeat in landscape. Also test the tablet drawer at 844px and confirm desktop restoration at 901px and wider.

1. Confirm the header shows the brand and one 44px menu button, without showing the full link row inline.
2. Open the menu. Confirm the drawer sits inside the viewport and scrolls independently when its links exceed the available height.
3. Confirm every link/button is at least 48px high and wraps long labels rather than stretching the viewport.
4. Navigate to a second route using a drawer link. Confirm navigation occurs and the drawer closes.
5. Reopen the drawer and press Escape. Confirm the drawer closes and focus returns to the menu button.
6. Tap outside the drawer. Confirm it closes.
7. Switch to desktop width above 900px. Confirm original desktop navigation is restored and the hamburger is hidden.
8. Repeat after logging in where a page's authenticated workspace changes its header or adds actions.

## Release boundary

This patch repairs the cross-page header navigation contract. It does not certify all page content, forms, work queues, dialogs, 3D camera controls or agent operations as mobile responsive. Full route acceptance remains open until visual and interaction checks pass on real Android/iPhone browsers.
