# MuscleNova · local development delivery

This release is for one trusted computer using fictional data. Keep the existing folder and database separate. See [the launch and upgrade guide](README.md) and [the verification record](BROWSER-BASELINE.md).

## A. Implemented and tested locally

| Area | Verified behavior | Boundary |
| --- | --- | --- |
| Accounts | Registration, login, reset code, password change, profile edits, session revocation, JSON export and deletion | Reset requires the trusted local operator. No email verification. |
| Dashboard | Calendar, completion, levels, compact mode, trainer summary, weekly streak calculation and recent food totals | XP uses distinct logged days. Compact mode is the extent of customization. |
| Exercises | 60 starter movements, multi-filter search, comparisons, recent views, favorites, variation editing, draft publication and stable target links | Coverage and sources need expert review. No automatic media uploads. |
| Anatomy | 49 entries across five categories, bookmarked pages, muscle links and selection of a landmark from the back view | Entries include portions and groups. Each stock name has an approximate coordinate. No segmented medical mesh. |
| Workouts | Generate, review, edit and save, custom day focus, preferred movement selection, exclusions, separate sets, session logging and progress comparisons | Sample schedules use rules. No assessment of injury, readiness or suitability. |
| Nutrition | Food totals, date selection, plan and edit recipes by serving count, aggregate weekly shopping, log the portions and switch weeks | Twelve food examples and five recipes. Matching requires grams and exact food names. No personal dietary targets or allergy screening. |
| Science | Eight starter records, search, topic and category filters, bookmarks, DOI link rendering, coach links and admin draft control | Short editorial summaries. No peer-review claim, live journal feed or automatic citation checking. |
| Human training | Private member threads, staff-only notes, opt-in and revoked history, slot conflicts, approval and cancellation, plan transfer and independent member copy | Local accounts only. No human service is staffed by this software. No payments. |
| Administration | Publication, role checks, account search, suspension, session invalidation, restoration and exercise variation edits | The owner bootstraps the first administrator locally. No enterprise audit trail. |
| Notifications | Reloaded local inbox and appointment decisions | No background push service. |
| Database | New database, simulated upgrades from versions 1, 2 and 3, preserved test records and checked foreign keys | Use an independent backup for an actual upgrade. No real member database was used. |

## B. Implemented demos and content scope

The five local demo coaches have independent names, stored prompts, keyword sets, focus areas, category-scoped retrieval, conversation histories, portrait choices and publication controls. They retrieve prewritten material, apply simple topic routing and can link to exercises, anatomy and papers. They can misclassify ambiguous questions and miss medical language. Stored model prompts are inactive. Usage statistics count calls since the version 4 migration, including unavailable attempts. The rate limit is 30 attempts per local account per minute. Tokens and costs remain zero.

The planner uses schedule, split, equipment, setting, experience, exclusions, preferences and priority. Strength and general fitness favor compound movements and hypertrophy favors isolation movements when sorting the example pool. This is a software heuristic. The cited studies do not establish its validity. Session duration limits the number of examples. No automatic load escalation or claim of optimal programming. Recording sets separately creates independent rows. The most recently created plan drives the dashboard.

The anatomy explorer projects an original polygon model in the browser. The region and landmark controls are interactive. The marker of a deep structure indicates only a surface area. Renamed or new records require coordinate mapping in web/atlas.js. The category list and individual pages remain available without this mapping.

| Primary category | Anatomy entries | Exercises by primary target |
| --- | ---: | ---: |
| Arms | 10 | 12 |
| Shoulders | 9 | 13 |
| Chest | 5 | 11 |
| Back | 6 | 11 |
| Legs | 19 | 13 |

### Sources and review

The original two records link to [Lloyd et al.](https://pubmed.ncbi.nlm.nih.gov/24055781/) and [Currier et al.](https://pubmed.ncbi.nlm.nih.gov/37414459/). Added reading covers [volume](https://pubmed.ncbi.nlm.nih.gov/27433992/), [frequency](https://pubmed.ncbi.nlm.nih.gov/29470825/), [equipment](https://pubmed.ncbi.nlm.nih.gov/37582807/), [sleep](https://pubmed.ncbi.nlm.nih.gov/33144349/), [protein in adults](https://pubmed.ncbi.nlm.nih.gov/28698222/) and [movement range](https://pubmed.ncbi.nlm.nih.gov/34170576/). Display titles are shortened. The records include citation links to the original publications. Adult research is not an individual recommendation for young athletes.

Food data uses rounded examples from [USDA FoodData Central](https://fdc.nal.usda.gov/). Added foods include Standard Reference identifiers in db/reading.js. Verify labels and preparation method. The supplement reading links to the [NIH Office of Dietary Supplements](https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-HealthProfessional/). For background on supervision see [Mayo Clinic](https://www.mayoclinic.org/healthy-lifestyle/tween-and-teen-health/in-depth/strength-training/art-20047758).

Anatomy reading comes from OpenStax Anatomy and Physiology 2e, sections [11.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-3-axial-muscles-of-the-head-neck-and-back), [11.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs) and [11.6](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs). The [ACE exercise library](https://www.acefitness.org/resources/everyone/exercise-library/) is another reference. The seated machine row and seated chest press link out to Mayo Clinic demonstrations. No external images or videos are bundled. These links require a user click.

The exercise library remains a starter set. Pattern-level variations are educational drafts. Comprehensive movement-specific coaching, reviewed media uploads, muscle-specific illustrations and realistic 3D anatomy remain open. Training goal filters describe movement emphasis. Existing plans do not automatically change after catalog edits.

## C. Disabled integrations and future activation

Only local demo mode runs. No commercial model is supported out of the box. ai/provider.js defines a future complete method. The server hardcodes live mode off. A key alone cannot activate it.

1. With explicit spending approval, select a provider and confirm its current account, credentials, billing, privacy and spending controls. No account or payment method is required now.
2. Build the server-only transport. Store its provider key in a deployment secret manager. Keep a separate server-side allowlist of enabled groups, model identifiers and explicit approval state. Never expose a key to the browser.
3. Before enabling network calls, enforce medical and scope checks before dispatch, validate the response, and add enforced per-user and global financial ledgers. The local demo records usage only. Atomically reserve a worst-case request cost, cap input and output tokens, reconcile actual charges and fail closed on missing prices or exhausted quotas. The current interface checks supplied limits only. It has no production ledger.
4. Test with a mock, including timeouts and disabled groups. With authorization, enable one group in staging, confirm token counts and costs against billing, then add other groups individually. Disable a coach in Admin to stop new questions or set server live mode false and restart. Revoke any compromised key.
5. Email, push, payment, invoicing, hosted storage and app-store services have no active adapters. Future integrations need separate approval, secrets, sandbox tests and budget controls.

## D. Additional services and assets

No commercial service was activated. The app needs additional work for live model transport, licensed exercise demonstrations, accurate anatomical surfaces, email, push, payment processing, invoicing, hosted storage and app-store distribution. The web manifest and [mobile notes](mobile/README.md) prepare a responsive web client. Native applications have not been built. The owner must supply any real trainer name, qualifications and service terms before offering real coaching.

## E. Limitations and release gates

- The SQLite file is unencrypted. Anyone with file or terminal access can inspect or change the data. Use fictional examples. Client assignments limit staff views, but administrators and the unassigned queue remain trusted. Training sharing exposes the last ten logged sessions and selected fields until revoked. Open screens update on refresh.
- The booking calendar uses a shared schedule, with one bookable slot at a time across staff. Free-text suggestions have no conflict check. Assigned plans are copies. No background synchronization or trainer billing is implemented.
- Personal calorie or macro prescriptions, body-composition analysis, progress photos, automatic allergy checks, micronutrient tracking and automated medical screening are absent. Unmeasured ingredients are shopping notes. An unmatched ingredient suppresses the estimated total for that recipe. Repeated logging adds another diary entry.
- Full branding and navigation administration, every notification preference, user upload handling, individual device names, extensive analytics, large-history pagination and live delivery remain open. No operating-system installation or native mobile validation has been performed.
- Before any public deployment, obtain a privacy and security review, validate youth safeguards and content with qualified reviewers, test backup restoration, review retention and deletion, use HTTPS with secure cookies and a host allowlist, and test real devices and additional browsers. Do not expose the current loopback server to a network. Keep all paid features and public hosting disabled.
