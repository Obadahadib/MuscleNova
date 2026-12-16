# MuscleNova • scope and verification

## A. Verified locally

Node integration tests cover scheduling constraints, all five coach scopes, medical redirection, asset responses, registration, login, logout, origin rejection, role enforcement, private record isolation, workout creation and edits, session and food persistence, saved references, chat separation, trainer replies, note privacy, appointment decisions, article publishing and deletion, screen template generation, account deletion and disabled provider limits. These Node checks cover HTTP, logic and templates. The separate [browser verification report](BROWSER-BASELINE.md) verifies selected interactions in Chromium at three viewport sizes.

## B. Implemented for evaluation

The responsive interface includes exercise search and filters, saved items, comparisons, recent items, global search, weekly planning, personal history, external load charts, milestones, JSON export, food totals, manual meal entries, an inbox and local updates. XP counts distinct logged days. Coach replies are predefined, selected from the catalog and scoped by group. Scope detection uses simple matching and can misclassify questions. The training generator uses days, equipment, experience, split, time, priority and exclusions. Goals label the plan but do not change progression. The schematic 3D figure uses a projected array of volumes with rotation, vertical pan, zoom and five regional targets. It does not show real muscle geometry.

A fresh database includes 38 exercises, 49 anatomy entries, two papers, four food examples and one recipe. The library is educational draft content. Article summaries link to [Lloyd et al.](https://pubmed.ncbi.nlm.nih.gov/24055781/) and [Currier et al.](https://pubmed.ncbi.nlm.nih.gov/37414459/). Training safety background is available at [Mayo Clinic](https://www.mayoclinic.org/healthy-lifestyle/tween-and-teen-health/in-depth/strength-training/art-20047758). Food values are rounded examples based on [USDA FoodData Central](https://fdc.nal.usda.gov/). Verify individual food records, preparation method and serving basis before publication. No clinician review is claimed.

### Anatomy and exercise foundation

| Primary category | Anatomy entries | Exercises by primary target |
| --- | ---: | ---: |
| Arms | 10 | 7 |
| Shoulders | 9 | 8 |
| Chest | 5 | 7 |
| Back | 6 | 7 |
| Legs | 19 | 9 |

The entries cover individual muscles, portions of muscles and groups. Attachment summaries for groups describe common patterns. The exercise links distinguish primary targets, assisting muscles and anatomy shown for context. The starter links and short practice examples are educational drafts. The database tests check record integrity and access permissions. They cannot establish clinical or anatomical accuracy. Get qualified review before broader use.

Anatomy reading comes from OpenStax Anatomy and Physiology 2e, sections [11.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-3-axial-muscles-of-the-head-neck-and-back), [11.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs) and [11.6](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs). The [ACE exercise library](https://www.acefitness.org/resources/everyone/exercise-library/) is another reference. The seated machine row and seated chest press link out to Mayo Clinic demonstrations. No external images or videos are bundled. These links require a user click.

The exercise library remains a starter set. Comprehensive variations, reviewed media uploads, muscle-specific illustrations, individualized exercise recommendations and realistic 3D anatomy remain open. Training goal filters describe movement emphasis. Existing plans do not automatically change after catalog edits.

## C. Disabled integrations and future activation

Only local demo mode runs. No commercial model is supported out of the box. ai/provider.js defines a future complete method. The server hardcodes live mode off. A key alone cannot activate it.

1. With explicit spending approval, select a provider and confirm its current account, credentials, billing, privacy and spending controls. No account or payment method is required now.
2. Build the server-only transport. Store its provider key in a deployment secret manager. Keep a separate server-side allowlist of enabled groups, model identifiers and explicit approval state. Never expose a key to the browser.
3. Before enabling network calls, enforce medical and scope checks before dispatch, validate the response, and add durable per-user and global usage ledgers. Atomically reserve a worst-case request cost, cap input and output tokens, reconcile actual charges and fail closed on missing prices or exhausted quotas. The current interface checks supplied limits only. It has no production ledger.
4. Test with a mock, including timeouts and disabled groups. With authorization, enable one group in staging, confirm token counts and costs against billing, then add other groups individually. Disable a coach in Admin to stop new questions or set server live mode false and restart. Revoke any compromised key.
5. Email, push, payment, invoicing, hosted storage and app-store services have no active adapters. Future integrations need separate approval, secrets, sandbox tests and budget controls.

## D. External work

A reviewed, commercially licensed and segmented anatomy mesh, verified exercise media, original coach portraits, a larger cited research and nutrition catalog, qualified trainer details, and device testing remain outstanding. No third-party model or likeness is bundled.

## E. Limitations

This is an early local build. Selected Chromium flows passed at three widths. Phase 1.2 moves save and welcome notices into the header, corrects the first milestone and adds a startup retry action. The dashboard still lacks streaks, customizable widgets and an appointment summary. Physical devices and other browser engines remain unverified. Phase 1.3 adds a browser reset form that needs a code from the trusted local operator. Email verification and email delivery are unavailable. Account sessions can be revoked together. Individual device identification is unavailable. No native apps, progress photo storage, real-time delivery, personal dietary prescriptions, allergy checking, supplement guidance, automatic shopping aggregation, detailed per-set histories, full custom split builder or appointment availability calendar are included. Different weights per set require separate movement rows. Full staff-to-client assignments, privacy audits, account restrictions, full settings management and advanced reporting remain open. Avoid using real health information or client data. Exercise targets use stable catalog IDs. Previously saved plans and logs keep the names recorded at the time. The dashboard uses the most recently created plan. Large histories are not paginated.
