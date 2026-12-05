# CALLORIA v8.18.0 — Assessment Layout Isolation

This package fixes a desktop/mobile CSS scope leak in the recruitment assessment enhancement. The earlier assessment layer applied one-column answer groups and flex action wrappers at all viewport sizes. v8.18.0 keeps structural overflow protections globally and confines touch-first layout changes to screens up to 760px wide. Compact-phone and short-landscape fallbacks are retained.

The package includes two targeted application-file replacements (`index.html` and `calloria-assessment-mobile-v8177.css`), one regression test and release documentation. It is not a complete copy of the CALLORIA application. Apply only the files listed in `INSTALL-GITHUB-v8.18.0.md`.
