# Install v8.16.9 — GitHub web interface

This is a one-file production hotfix. No terminal, PowerShell, Command Prompt or local project replacement is required.

## Replace one existing file

1. Open `https://github.com/zaksz1991/calloria` and select the `main` branch.
2. Open the `build` folder.
3. Open `calloria-organization-admin-mobile-v8168.mjs`.
4. Select the pencil / Edit this file control.
5. Open the same-named file from this ZIP package and copy its complete contents.
6. Replace the entire GitHub editor contents with the package file. Do not paste it at the bottom of the existing file.
7. Commit the change directly to `main` with a message such as `Fix organisation mobile build gate class token validation`.

## Do not replace or add

- Do not replace `vite.config.js`.
- Do not add another import or plugin registration. The current configuration already registers `calloriaOrganizationAdminMobileV8168Plugin()` once.
- Do not replace `js/main.js`, `styles.css` or any mobile CSS file.
- Do not change Supabase, database migrations, environment variables, authentication or role-permission logic.

## Optional regression test

The package includes `tests/organization-admin-class-token-contract-v8169.test.mjs`. It may be copied into the repository's `tests` folder as a regression test. The production fix itself is only the one build plugin file.

## Verify Vercel

After committing, inspect the new deployment. Expected sequence:

1. Install preflight passes.
2. Navigation and v8 integration audits pass.
3. The organisation plugin logs that local/cloud workspace contracts are validated.
4. Vite proceeds to transform and bundle the application.

This hotfix has not been deployed by this package. A green Vercel production build must be confirmed in the Vercel deployment log.
