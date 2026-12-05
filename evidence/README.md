# v8.15.1 visual test evidence

All images in this directory were captured from the local synthetic browser fixture. The fixture mirrors the current Agent Desk page structure and loads the v8.15.1 CSS and runtime; it is not a screenshot of the deployed Vercel app.

- `phone-320-menu-closed.png` / `phone-320-menu-open.png`: collapsed and expanded mobile navigation.
- `phone-320-composer-top.png` / `phone-320-composer-scrolled.png`: long manual interaction form before and after internal form scrolling, with a separate action footer.
- `phone-390-*`, `phone-430-*`, `phone-landscape-*`, `tablet-*`: the same mobile checks at other viewport sizes.
- `compact-desktop-desktop.png` / `desktop-desktop.png`: compact desktop wrapping and regular desktop workbench layout.

These images support the 166 local Chromium fixture checks. They do not establish physical-device compatibility or production deployment.

## v8.15.2 evidence

The `phone-*-case-selected.png`, `phone-*-customer-selected.png`, and `phone-*-customer-create-dialog.png` images are Chromium screenshots of synthetic fixture pages reproducing the inspected Case Desk / Customer 360 DOM and relevant layout patterns. They are not screenshots from the live Vercel deployment. The mobile dialog captures show the native CRM form and its persistent action area at the 320px viewport; selected-workspace captures show the return control and focused detail/profile state.
