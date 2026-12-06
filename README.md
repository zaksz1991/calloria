# CALLORIA v8.20.12 — Privacy & Commercial Terms Preparation

**Package type:** documentation-only preparation overlay. It does not change application runtime, authentication, Supabase, Vercel, database migrations, or deployment settings.

## Purpose

Prepare CALLORIA's public privacy and terms documentation for review against Nigeria's Data Protection Act 2023 and the Nigeria Data Protection Act General Application and Implementation Directive (GAID) 2025.

## Important status

These are working drafts and operational templates, **not approved legal instruments and not evidence of regulatory compliance**. Do not publish them unchanged. Several organisation-specific facts are deliberately marked `CONFIRM BEFORE PUBLICATION`; they cannot safely be inferred from the public website or source repository.

## Contents

- `docs/legal/PRIVACY-NOTICE-DRAFT.md` — user-facing privacy notice draft.
- `docs/legal/TERMS-OF-USE-DRAFT.md` — user-facing terms draft for a simulated career/operations product.
- `docs/legal/COOKIES-AND-DEVICE-STORAGE.md` — known browser storage and third-party resource disclosures, plus verification items.
- `docs/legal/DATA-SUBJECT-REQUEST-PROCEDURE.md` — internal process for access, correction, deletion, objection and related requests.
- `docs/legal/PROCESSOR-AND-TRANSFER-REGISTER.csv` — processor, subprocessor and transfer register template.
- `docs/legal/LEGAL-PUBLICATION-BLOCKERS.md` — information and operational controls that must be resolved before publication.
- `docs/legal/LEGAL-REFERENCES.md` — primary Nigerian legal references and the evidence basis used.

## Installation

1. Extract the package.
2. Merge the `docs/legal/` folder into the existing CALLORIA repository.
3. Do not replace application files or Vercel/Supabase configuration.
4. Complete every `CONFIRM BEFORE PUBLICATION` item with the actual business, system and provider information.
5. Have Nigerian privacy/legal counsel review the documents before publication.

No code deployment is required for this documentation-only package. Public website links/pages have intentionally not been added because publishing incomplete legal notices would be misleading.
