# FLOORSHIFT 3D / CALLORIA v8.12.4 — CI Runtime Alignment

## Purpose

Repair a deterministic CI configuration conflict without changing the gameplay code, application data model, recruitment flow, or operational simulation.

## Verified source-level defect

The production regression workflow selected Node.js 24 directly, while the repository declares Node.js 22.x in `package.json`, pins Node 22.16.0 in `.nvmrc`, and the `preinstall` build preflight exits with an error unless the active Node major version is 22.

This makes the regression workflow's dependency-install step incompatible with the repository's own install guard.

## Changes

- Both production workflows now read the Node version from `.nvmrc`.
- Both workflows use `actions/checkout@v7` and `actions/setup-node@v7` consistently.
- The regression workflow keeps its syntax/integration check, full test command, production build and GLB output audit.
- A regression test checks that the package engine, `.nvmrc`, and both workflows stay aligned.

## Scope

This is a targeted CI repair. It does not alter the main agent shift, recruitment, 3D scene, CRM, dialler, email, chat, supervisor, QA, career progression or Supabase functionality. It is not a complete repository snapshot.
