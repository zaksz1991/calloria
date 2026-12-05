# Final integration note — v8.17.5

The currently visible repository runner was inspected directly. Although it appended a Markdown summary, that summary contained the aggregate status and per-file pass/fail table only. The v8.17.4 regression test already present in the repository requires the failed test title and assertion excerpt to be included in `GITHUB_STEP_SUMMARY`; that behaviour was absent from the visible runner. This package aligns the implementation with that existing test contract.

This change removes the need to retrieve diagnostic ZIPs just to identify the top-level failure. It does not remove the artifacts and does not make an unsuccessful test run successful.

After this two-file change is committed, the next automatic GitHub Actions runs will expose concise failure evidence on the run summary page. The test failure itself must then be fixed based on that evidence. No specific failing application test can honestly be named until a current run executes with this replacement.
