# CALLORIA v8.20.10 — GUI Installation

**Purpose:** Repair the v8.12 recovery-chain integration gate which currently stops the Vite production build.

## Replace exactly two files

1. `package.json`
2. `tests/package-manifest.test.mjs`

Do not replace `vite.config.js`, the recovery plugin, or any application runtime file for this repair. Do not remove any existing project folders, `.git`, `public/assets`, local environment files, or Supabase configuration.

## File Explorer / GitHub Desktop

1. Download and extract `CALLORIA-v8.20.10-Recovery-Chain-Gate-Repair.zip`.
2. Open the existing CALLORIA working copy in GitHub Desktop and choose **Repository → Show in Explorer**.
3. Copy the two files from the extracted archive into the matching project paths, allowing those two files to be replaced.
4. Return to GitHub Desktop and inspect the changed-file list. It must show only `package.json` and `tests/package-manifest.test.mjs` from this repair.
5. Commit with: `CALLORIA v8.20.10 — restore v8 recovery-chain script contracts`.
6. Push the commit to `main`.
7. Inspect the new Vercel deployment log. The required next milestones are: npm install/preinstall passes; navigation audit passes; v8 integration audit passes; Vite starts; v8.12 recovery integration audit passes; Vite transforms modules; postbuild artifact audit passes.

## Important

This repair does not disable, skip, or weaken the recovery-chain audit. It restores the named npm script contracts that the audit requires. The package's focused manifest tests validate the restored commands. The complete Vercel build remains the final confirmation because the recovery audit also executes its cumulative v8.9–v8.12 regression tests and a legacy portability audit.
