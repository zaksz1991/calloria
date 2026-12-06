# Unity 6 simulation acceptance — v8.20.27

## Supplementary employee practice history

- [x] Inbound, outbound and digital support scenarios are allow-listed.
- [x] Completion results are accepted only with the `session-only-practice-feedback` authority marker.
- [x] Only hired employees with onboarding status `in_progress` can save supplementary records.
- [x] Score, maximum score and pass-threshold consistency are validated.
- [x] Pass and unsuccessful attempts are retained for learning history.
- [x] Attempt retention is bounded to 20 records.
- [x] Immediate duplicate event deliveries are suppressed.
- [x] Result records contain no customer transcript or free-text response.
- [x] OJT overview presents attempt counts and latest/best practice scores.
- [x] Four mandatory OJT progress flags are not modified.
- [x] Supervised module evidence, trainer review, certification, workstation allocation and shift gate are unchanged.
- [x] Live call, CRM, production QA, salary and incentive data remain untouched.

## Still required before release

- [ ] Run the complete CALLORIA serial Node regression suite.
- [ ] Run the complete repository Vite production build and post-build audits.
- [ ] Generate and deploy the Unity WebGL player with Unity Editor 6000.3.x.
- [ ] Test actual desktop and mobile browser integration on deployed URLs.
- [ ] Confirm local profile persistence across reloads in the actual app; this overlay makes no claim of new cloud cross-device sync.
