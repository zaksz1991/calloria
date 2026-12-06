# Changelog

## v8.20.27 — Unity 6 supplementary OJT practice history

- Captures completion results from the three allow-listed Unity practice scenarios for hired employees whose onboarding remains in progress.
- Saves bounded, transcript-free attempt records to `state.onboarding.unityPracticeSessions` through the existing application save path.
- Retains at most 20 attempts and suppresses immediate duplicate completion events.
- Displays per-channel attempt count, best score and latest threshold outcome in the OJT overview.
- Keeps the four mandatory OJT modules, trainer approval, workstation allocation and shift gate unchanged.
- Explicitly excludes live contact, CRM, QA, customer KPI, salary and incentive data.
- Adds 15 focused OJT evidence bridge tests; combined carried-forward Unity suite: 67 passing.
