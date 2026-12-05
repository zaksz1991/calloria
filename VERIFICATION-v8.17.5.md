# Verification — v8.17.5

## Local verification performed

Runtime: Node.js v22.16.0.

The replacement runner passed syntax validation with `node --check`.

The three existing v8.17.4 public-summary regression cases and three new v8.17.5 summary-evidence regression cases were executed against isolated repository fixtures:

- 6 tests passed.
- 0 failed.

Coverage included: actual failed-test title and assertion excerpt in `GITHUB_STEP_SUMMARY`; redaction of environment secrets; successful aggregate reporting; non-zero exit when the aggregate suite fails; presence of an excerpt in JSON and Markdown summaries; and bounded summary size.

## Not verified

- The complete CALLORIA repository test suite.
- `npm run check` against the full repository.
- The full Vite build or post-build artifact audit.
- GitHub Actions after this replacement has been committed to `main`.
- Vercel deployment or live authenticated operations.

The package is a targeted CI diagnostic repair, not a declaration that the application is production-ready.
