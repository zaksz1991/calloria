# FLOORSHIFT 3D v8.16.6 — Voice Operations Mobile

A cumulative targeted overlay that makes the existing authenticated Voice Operations console usable on phones and tablets.

Start with `INSTALL-GITHUB-v8.16.6.md`. This package is not a full repository replacement. It carries forward the v8.16.3 Operations Intelligence validator correction and the v8.16.4/v8.16.5 build plugins needed by the cumulative Vite configuration.

The new runtime only handles responsive navigation and call-history labels. It does not change the voice API or provide a browser softphone.

Verification performed: 12 Node regression tests, 183 Chromium fixture assertions across nine viewport sizes, JavaScript syntax checks, CSS parsing and ZIP integrity. The full application build and live provider workflows were not run.
