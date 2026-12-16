# MuscleNova browser baseline • Phase 1.1

16 December 2026 · development · application source unchanged from f5ad970

## Outcome

The original 11 Node test entries passed. The browser runner reported 19 passing entries, including the parent and three viewport groups. That represents five workflow scenarios at each of three sizes. No page exceptions, console errors, unexpected HTTP failures or horizontal overflow were observed by those checks. Manual inspection also found UI defects below.

| Chromium viewport | Interaction | Workflow groups passed |
| --- | --- | --- |
| 1360 × 850 | Desktop sidebar | 5 of 5 |
| 768 × 1024 | Touch-enabled menu | 5 of 5 |
| 390 × 844 | Touch-enabled menu | 5 of 5 |

## Test environment

Node 24.24.0, Playwright 1.62.1 and headless Chromium 158.0.8127.0 on Linux. The normal Playwright download endpoint was unavailable in the audit environment. The runs used the CHROMIUM override with a separate Linux test executable from @sparticuz/chromium 158.0.1. That binary is outside the project. The default browser download was not verified here. See [README](README.md) for setup.

The application runs locally. Each screen size has a fresh database and two isolated browser contexts. Credentials are generated for the test. The browser cannot follow external requests during these flows. The test stops each child process and removes its temporary database on normal completion or test failure. No paid integrations, live model calls or production data.

## Verified interactions

Before the scenarios, the runner opens the homepage, enters and dismisses the login dialog with the keyboard, checks focus restoration, registers a member and verifies the greeting. It checks the document and selected containers for horizontal overflow.

1. Generate a default plan, scroll the editor, save, change a row to nine reps, reload, log seven, inspect Progress and verify that the plan and logged values remain distinct after re-login.
2. Combine category and text filters, save a favorite, reload, filter to saved entries, remove the favorite and compare two exercises.
3. Visit the five demo tabs, route a Chest question from Arms and check the saved question is displayed in the original group only.
4. Log the sample food and check its displayed total, filter research, select an anatomy region and open the remaining member screens.
5. Register a separate member, check for empty plan, progress, food and conversation views, then promote that fictional account with the operator command. Verify admin access, create a draft and confirm that the original member still lacks admin navigation and cannot see the draft in Research. Existing HTTP tests separately cover selected rejected actions.

## Observed problems for the next change

| Priority | How to reproduce | Observed result and proposed acceptance check |
| --- | --- | --- |
| High | At 768 × 1024, log a session and immediately open Progress. | The Saved notice covers the center of Save check-in. A separate hit test at the center returned the notice while visible and the button after dismissal. The button should be readable and clickable throughout. |
| Medium | At 390 × 844, sign in with a saved workout and open Progress immediately after a save. | Welcome obscures the middle dates in Your week. Saved can obscure the Heaviest recorded loads heading. Keep notifications away from essential content without losing accessible status announcements. |
| Low | Open Progress after the first session at any tested size. | The first milestone reads “1 days”. Expect “1 day” and plural wording for other milestones. |

These observations are documented separately from the green checks. The current width checks do not detect vertical overlays or wording mistakes. UI fixes remain pending.

## Evidence and limits

Each width produces landing.png, dashboard-welcome.png, dashboard.png, progress-saved.png and progress.png under test-results. Transient captures depend on timing. The clean dashboard and progress views are captured after reload. Screenshots are local review material, excluded from Git.

These are desktop Chromium viewport simulations. Touch is enabled for the smaller views. No physical device, Safari, Firefox, comprehensive accessibility audit, production security assessment or visual pixel comparison was performed. Navigation to the trainer, notifications and settings screens is covered, not every action on them. Coach response quality, workout suitability and scientific accuracy are outside this baseline.
