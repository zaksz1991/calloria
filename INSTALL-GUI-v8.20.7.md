# CALLORIA v8.20.7 — GUI Installation

This is a single-file repair and supersedes v8.20.6. Do not install both releases.

1. Extract the ZIP.
2. Open the existing CALLORIA project folder in File Explorer.
3. Copy `tests/package-manifest.test.mjs` from this release into the existing `tests` folder, replacing the file with the same name.
4. Do not copy the root `package.json` or `.nvmrc` from this archive; those are verification fixtures only. Do not replace workflows, application runtime, dependencies, Supabase files, environment files or assets.
5. Review the single changed source file in GitHub Desktop. Commit as `CALLORIA v8.20.7 — make manifest contract tests resilient` and push to `main`.

No dependencies, secrets, environment variables, database migrations or runtime modules are added or changed.
