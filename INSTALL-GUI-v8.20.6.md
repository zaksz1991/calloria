# CALLORIA v8.20.6 — GUI Installation

This is a one-file source repair for the existing CALLORIA repository. It is not a complete application replacement.

1. Download and extract the ZIP.
2. Open the existing CALLORIA project folder in File Explorer.
3. Open the extracted `CALLORIA-v8.20.6-Test-Manifest-Repair` folder.
4. Copy its `tests/package-manifest.test.mjs` into the existing project's `tests` folder and replace the file with the same name.
5. Do not replace `package.json`, `package-lock.json`, `.nvmrc`, `.git`, `vite.config.js`, application files, Supabase files, environment files, or model assets.
6. Review the single changed source file in GitHub Desktop. Commit with: `CALLORIA v8.20.6 — repair stale package manifest assertions`.
7. Push to `main`. The existing production workflows will run the full suite, source checks, and independent production build.

No dependency installation, database migration, secret, or environment-variable change is introduced by this repair.
