# FLOORSHIFT 3D / CALLORIA v8.17.4 — Public CI failure summaries

A targeted CI diagnostic improvement for the existing v8.17.2 test runner.

The runner already uploads detailed artifacts and writes a basic job summary. This update adds short, redacted excerpts from each isolated failing test file (or the aggregate-only failure) to the GitHub Actions job summary. The full artifacts remain available for complete logs.

This package does not fix the unknown failing repository test. It makes the failing assertion visible on the run summary so the next repair can be precise without requiring the user to download and attach diagnostic ZIPs.
