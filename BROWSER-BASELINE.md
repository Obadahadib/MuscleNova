# MuscleNova browser verification

## Connected local edition · database version 4

The clean checkout for [the tested application commit](https://github.com/Obadahadib/MuscleNova/commit/ea982a28e1fb690647efec8ff8d6c4c658e6efc8) passed 25 Node test entries and 57 Chromium scenarios. The browser runner reports 77 passes because it also counts five groups and their fifteen viewport subgroups. No tests failed, were cancelled or skipped. The checkout reused the locked Playwright dependencies and local Chromium executable. Tests used temporary databases and fictional accounts.

| Browser workflow | Desktop 1360 × 850 | Tablet 768 × 1024 | Phone 390 × 844 |
| --- | ---: | ---: | ---: |
| Baseline | 7/7 | 7/7 | 7/7 |
| Accounts | 3/3 | 3/3 | 3/3 |
| Anatomy and exercise library | 3/3 | 3/3 | 3/3 |
| Connected workspaces | 4/4 | 4/4 | 4/4 |
| Operator controls | 2/2 | 2/2 | 2/2 |
| **Total** | **19/19** | **19/19** | **19/19** |

The six additional scenarios per viewport cover the following workflows.

1. Schedule a recipe, change servings, check ingredient totals, log a meal and switch weeks.
2. Select a rear shoulder landmark in the model, filter the research catalog, inspect the DOI, save a paper, open a coach, choose a portrait and request a reading.
3. Create a custom split, select a preferred movement, separate two sets with different repetitions and compare the total over a 30-day period.
4. Use independent staff and member browser contexts to open and reserve a time, opt into history sharing, accept the appointment, assign a plan, review and save a copy, and verify updates and dashboard layout settings.
5. Search for a member in Admin, suspend them, observe session revocation, then restore and sign in.
6. Change an exercise variation as an administrator and verify it on the member account.

Node checks additionally cover 30-minute slot conflicts, access by a different trainer, cancellation and release, consent revocation, activity accounting, foreign keys, synthetic upgrades, shopping arithmetic, plan selection and local startup. The launcher test disables automatic browser opening and checks the local server and web manifest. No Windows or macOS shell was available for native launcher testing.

The suite generated 83 local screenshots. Browser requests outside loopback were blocked. No external video, DOI destination, real AI, app installation, physical phone, Safari or Firefox was tested. The browser used Chromium 158.0.8127.0 on Linux with touch emulation at the two smaller viewports. Browser tests check selected interactions and overflow. No claim is made about every device, clinical validity or production readiness.

Earlier results below describe their respective historical builds.

## Phase 2.1 · 16 December 2026

A clean development checkout passed 17 Node test entries and 39 browser scenarios. The browser runner also counts 12 grouping entries, for 51 total. Zero failures or skipped tests in either run.

| Chromium viewport | Existing scenarios | Library scenarios |
| --- | --- | --- |
| 1360 × 850 | 10 of 10 | 3 of 3 |
| 768 × 1024 | 10 of 10 | 3 of 3 |
| 390 × 844 | 10 of 10 | 3 of 3 |

### Library checks

1. Open a muscle from the map, reload its page, save and reopen the entry, and follow its linked exercises. Verify that the primary result comes first. Combine a supporting muscle with a different primary category, a search term, machine, equipment, pattern, difficulty, type and goal. Return from the exercise to the muscle and open its demo coach.
2. Compare three movements, remove one, revisit the first exercise and verify that it moves to the top of Recent without creating a duplicate. The baseline separately verifies saved exercises across reloads.
3. In a separate fictional admin account, create an anatomy entry with an article, assign it to an exercise with a supporting muscle and save a draft. Verify that the member cannot see that draft, then publish it and check the member's view.

Database tests check the five categories, 49 anatomy entries and 38 exercises on a fresh install. They verify link integrity, invalid associations, role restrictions, renaming, draft visibility, deletion and an upgrade from a modified version 2 fixture. No personal database was used. Tests validate software behavior. The educational text and movement links still need expert review.

The seven new images per width cover the map, a muscle page, linked results, exercise details, the library, a comparison and the exercise editor. The screenshots use fictional data. Tests block external requests and do not play external media. The run used Node 24.24.0, Playwright 1.62.1 and Chromium 158.0.8127.0 with the executable override on Linux. Smaller sizes emulate touch. No physical device, Safari or Firefox was tested.

## Phase 1.3 · 16 December 2026

The clean checkout passed all 14 Node test entries, with zero skipped. The browser suite ran 30 scenarios and reported 38 passing entries including eight parent groups. The earlier baseline is preserved below.

| Chromium viewport | Existing scenarios | Account scenarios |
| --- | --- | --- |
| 1360 × 850 | 7 of 7 | 3 of 3 |
| 768 × 1024 | 7 of 7 | 3 of 3 |
| 390 × 844 | 7 of 7 | 3 of 3 |

### Account workflows

1. Switch from sign-in to registration, check password visibility, edit a fictional profile, reject a schedule with no days, save two days and check that the next plan reuses them after reload. Confirm that planning preserves the profile notes and notification choice.
2. Open two browser sessions. End the other session and verify its next session check clears the page. Sign in again, reject mismatched new passwords, change the password and verify that both sessions end.
3. Issue a one-time code on the local test machine, reset the password, sign in with the replacement and confirm the earlier session has ended. Download the JSON, read the exported name, check for omitted password and session fields and delete the test account.

The Node checks include a version 1 database upgrade with fictional records, account isolation, schedule replacement, invalid profile input, password changes, expired, superseded and reused codes, and both operator recovery paths. The tests use disposable databases. No existing project database is used for testing.

Each viewport adds seven screenshots covering sign-in, registration, profile, training, sessions, password change and recovery. The screenshot helper checks that credential inputs are empty. These checks used Node 24.24.0, Playwright 1.62.1 and Chromium 158.0.8127.0 on Linux with the executable override described below. Touch-enabled viewports simulate a tablet and phone. Physical devices, Safari and Firefox remain untested. This is a local functional check. Production security review, email verification and hosted recovery remain outside scope.

## Phase 1.2 · 16 December 2026

The development build passed all 11 Node test entries. Chromium ran seven scenarios at each of three sizes with no failures. The browser runner counts 25 entries including four grouping tests. The earlier baseline is preserved below for comparison.

| Viewport | Scenarios passed | Navigation |
| --- | --- | --- |
| 1360 × 850 | 7 of 7 | Desktop sidebar |
| 768 × 1024 | 7 of 7 | Touch and keyboard menu |
| 390 × 844 | 7 of 7 | Touch and keyboard menu |

### Results of the three fixes

- **Saved notice** — After logging a session, the test opens Progress, confirms that Saved is still present and checks which element receives a click at the center of Save check-in. It submits a fictional note and verifies that the note survives reload.
- **Welcome notice** — After sign-in, the test compares the bottom edge of the notice with the top of the seven dates. The header leaves the calendar visible. Notices travel with the header when the page scrolls.
- **Milestones** — After the first session, the test checks “1 day” and “5 days” in Progress.

### Additional checks

The five original workflows remain in the suite. The plan editor now tests selecting no days, reading the validation message and correcting the selection. Two more scenarios run at each width.

1. Simulate a single failed startup response, choose Try again and verify the sign-in action returns.
2. Check the first-week view, settings and notification buttons, three dashboard shortcuts and focus after navigation. On the two smaller screens, check that the menu keeps keyboard focus, closes with Escape, a tap outside or Close menu, and returns focus to its opener after Escape.

Each size has seven local screenshots showing the homepage, an intentionally failed startup, a fresh dashboard, the dashboard with and without Welcome, and Progress with and without Saved. Two extra screenshots show the open menu at the narrower widths. Screenshots capture fictional data and are excluded from Git. The tests use a separate local database for each viewport. See [README](README.md) to reproduce them.

The homepage and dashboard use shared templates and original vector artwork. This work covers their layout and existing actions. Customizable dashboard sections, streaks and appointment summaries remain open. Coaches still use predefined local responses. Browser and device limits below still apply.

## Phase 1.1 · Historical baseline

16 December 2026 · development · application source unchanged from f5ad970

### Original outcome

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

## Original findings addressed in Phase 1.2

| Priority | How to reproduce | Observed result and proposed acceptance check |
| --- | --- | --- |
| High | At 768 × 1024, log a session and immediately open Progress. | The Saved notice covers the center of Save check-in. A separate hit test at the center returned the notice while visible and the button after dismissal. The button should be readable and clickable throughout. |
| Medium | At 390 × 844, sign in with a saved workout and open Progress immediately after a save. | Welcome obscures the middle dates in Your week. Saved can obscure the Heaviest recorded loads heading. Keep notifications away from essential content without losing accessible status announcements. |
| Low | Open Progress after the first session at any tested size. | The first milestone reads “1 days”. Expect “1 day” and plural wording for other milestones. |

These observations are documented separately from the green checks. The original width checks did not detect vertical overlays or wording mistakes. See the Phase 1.2 regression checks above.

## Evidence and limits

In Phase 1.1 each width produced landing.png, dashboard-welcome.png, dashboard.png, progress-saved.png and progress.png under test-results. Transient captures depend on timing. The clean dashboard and progress views are captured after reload. Screenshots are local review material, excluded from Git.

These are desktop Chromium viewport simulations. Touch is enabled for the smaller views. No physical device, Safari, Firefox, comprehensive accessibility audit, production security assessment or visual pixel comparison was performed. Navigation to the trainer, notifications and settings screens is covered, not every action on them. Coach response quality, workout suitability and scientific accuracy are outside this baseline.
