# CALLORIA v8.17.9 — Build hotfix

A targeted repair for the v8.17.8 accessibility stylesheet import that caused the production Vite build to stop.

The accessibility stylesheet remains at the project root and remains linked from `index.html`. The invalid duplicate CSS import is removed from the runtime module. No gameplay or business workflow is changed.

See `INSTALL-GITHUB-v8.17.9.md` before applying. This is a targeted hotfix overlay, not a full CALLORIA application archive.

Verification in a merged v8.17.8 enhancement workspace: 38 focused regression tests passed; 10 JavaScript/MJS syntax checks passed; 4 local JS imports checked with 0 unresolved.
