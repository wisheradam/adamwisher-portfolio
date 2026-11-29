# adamwisher.com Product Metrics and Success Criteria v1.0

## Purpose and evidence baseline

The product should deliver comprehensive professional information with minimal friction and a refined, accessible experience. Measure whether visitors can make a professional assessment and whether operators can maintain accurate content safely and quickly. [Product strategy](PRODUCT.md)

Discovery baseline, 29 November 2026. [Reviewed main](https://github.com/wisheradam/adamwisher-portfolio/commit/ae1113dd084301613233934fdcd225eb1895a5a9) and standalone [product strategy Draft #18](https://github.com/wisheradam/adamwisher-portfolio/pull/18).

| Surface | Current evidence and limits |
| --- | --- |
| Public portfolio | Home, Work, About, Education, Contact and sitemap returned HTTP 200. The sitemap lists six public case studies. Apps loaded and History returned 404. HTTP inspection establishes route availability at the time of review. |
| Ask Adam | Home exposes the assistant and the public endpoint returned a sample response. Main implements curated retrieval, optional configured generation and a fallback. A response alone does not establish production model identity, accuracy, latency percentiles or availability. [Endpoint](app/api/ask-adam/route.ts) · [Knowledge contract](data/knowledge/README.md) · [Evaluation script](scripts/validate-ask-adam.mjs) |
| Communications | Contact page and AWS SES handler exist. The handler validates input and consent, applies abuse controls, and awaits provider acceptance. The honeypot response is outside valid-message measurements. Production provider aggregates and mailbox delivery were unavailable. No test mail was sent. [Handler](app/api/contact/route.ts) |
| Access and administration | Anonymous requests redirected separately to Projects and Admin sign-in. Main includes Projects, Apps, Experience, Education, Certifications, Releases, Timeline, SEO, Redirects, Feature Flags, Media, Users and Audit functions. Verify the actual module inventory from route and permission definitions before each acceptance review. Authenticated production behavior was unavailable. The six snapshot-backed content types and legacy Projects have different publication paths. [Admin routes](app/admin) · [Modules](lib/admin/module-config.ts) · [Publication](lib/admin/publication.ts) |
| Design and tests | Desktop and mobile Figma frame structure, handoff and navigation code support route candidates below. Current CI uses Chromium and isolated PGlite for browser acceptance. Precise mobile action counts, physical browsers and WCAG conformance require separate evidence. [Figma](https://www.figma.com/design/lkL7HRzIdYIoQt5ZMd6Dxd) · [Handoff](docs/figma-desktop.md) · [Redesign](docs/figma-redesign-implementation.md) · [CI](.github/workflows/ci.yml) |
| Analytics and operations | No engagement instrumentation was identified in inspected application code. Analytics accounts, monitoring configuration, field performance and raw production reports were unavailable. Repository CI and controlled tests are available as verification sources. They do not supply product KPI baselines. |
| Persistence and recovery | Main includes local PGlite and an Aurora Data API adapter. The approved Neon Free direction and publication-aware private S3 work remain in Drafts #14 and #16. Database API or isolated fixture results do not establish live application or recovery acceptance. Draft #17 documents operational readiness and evidence gaps. [Neon](https://github.com/wisheradam/adamwisher-portfolio/pull/14) · [S3](https://github.com/wisheradam/adamwisher-portfolio/pull/16) · [Engineering handbook](https://github.com/wisheradam/adamwisher-portfolio/pull/17) |

## North Star and reporting

**Product Task Success Rate (PTSR)** = 100 × successfully completed key task attempts / all attempted key tasks. Target **≥95%**, reported independently for visitors and administrators. Register a task with its start, success condition and timeout before collecting data. Count an incomplete, abandoned, or timed-out started task as unsuccessful. Remove only invalid sessions under a recorded exclusion rule. Report sample sizes, task mix, device class, environment, time window, and observed values. Keep research, controlled acceptance and production telemetry results separate. Critical security, privacy, integrity, authorization and publication checks require complete coverage and **100% acceptance** independently.

| Journey and audience hypothesis | Observable success |
| --- | --- |
| Recruiter finds identity, specialization, experience and contact | Identifies the correct profile facts and reaches the contact method from Home. |
| Hiring manager evaluates a project | Opens the relevant case and identifies problem, personal role, and documented outcome or explicit outcome limitation. |
| Professional partner examines a comparable initiative | Finds a relevant case and reaches the desired contact path. |
| Portfolio visitor asks about a credential or past work | Gets a supported answer with relevant evidence or an appropriate deferral. |
| Authorized private reviewer | Reaches the intended permitted item, with the anonymous boundary separately verified. |
| Administrator prepares and publishes content | Completes the assigned role-appropriate lifecycle and verifies the expected anonymous state. |

These are testable personas inferred from product scope. Research validation is pending. Track engagement, portfolio exploration, relevant inquiries and editorial efficiency alongside PTSR.

## Product Quality Score

| Category | Weight | Scored IDs |
| --- | ---: | --- |
| Content Completeness & Quality | 15% | C01, C05, C06, C07, C08, C10, C11 |
| UX Quality | 15% | U01, U02, U03, U04, U06 |
| UI & Design Quality | 10% | D01, D02, D05, D06, D07, D08, D09 |
| Information Architecture | 10% | I01, I02, I03, I05 |
| User Engagement | 10% | E01, E04, E06, E07, E08 |
| Ask Adam AI Quality | 10% | A01, A07, A08 |
| Admin Console Reliability | 10% | R01, R02, R05, R06 |
| Content Management Efficiency | 10% | M01–M10 |
| Communication Reliability | 5% | K01, K02, K05, K06 |
| Technical Quality | 5% | T01, T02, T03, T04, T07 |

Use equal weight for applicable scored IDs within each category. The other IDs are diagnostics or gates. This avoids counting role/problem completeness separately from the aggregate, mobile completion again in UX, pages again in engagement, benchmark performance again alongside field vitals, and critical AI/privacy failures again in scoring. The engaged-session composite, nested one-project reach and AI composite scenario success remain visible diagnostics. M01–M08 represent separate timed operations.

For an upward target T normalize observed x as 100 × min(1, x/T). For a downward target T > 0 normalize as 100 × min(1, T/x), with x = 0 scoring 100. This applies to counts, rates, ratings, and timings according to direction. An exact-zero defect target scores 100 at zero and 0 otherwise. Binary acceptance scores 100 for complete pass and 0 for fail, including full checklist rates marked exact. Round only the display. Category score = mean normalized value. Overall score = sum of category score × weight/100. Target **≥95/100**. Bands on the unrounded score are Exceptional ≥98, Excellent ≥95 and <98, Good ≥90 and <95, Needs Improvement ≥80 and <90, Unsatisfactory <80.

Report coverage as observed scored IDs / applicable scored IDs overall and per category. Also report coverage by total category weights represented and separately for mandatory gates. Owner-approved NOT APPLICABLE IDs may leave the denominator with rationale and scope. No overall score when a category has zero applicable IDs or coverage is below 100%. Optional partial reporting must be labeled provisional with missing IDs shown. No overall score or partial result clears failed or unevidenced gates. For example, nine fully measured category scores of 100 and a fully measured score of 80 in the 10% User Engagement category yield 98/100. A missing scored input instead withholds the overall score.

## Registry conventions

Use the [customer evidence framework](customers/README.md) for participant research and public-safe evidence linked to this registry.

Each row inherits its category objective and the profile’s responsible role, environment, evidence source, instrumentation, minimum and frequency. Baseline and initial status are **unknown / NOT MEASURED** for every ID unless an actual registry observation is recorded. Discovery smoke results are evidence inventory only. Record metric ID/version, environment, dataset or fixture version, SHA if relevant, date/window, numerator and denominator, raw result/unit, threshold, status, evidence link, exclusions and limitations.

- **Rate** = 100 × named successes / eligible opportunities. **Checklist** = 100 × passed required checks / all applicable checks, with skipped required checks missing evidence. **Mean**, **median** and **p95** use eligible observations. For percentiles use nearest rank (sort ascending, select ceiling of percentile × n) unless the official field data source defines the estimator. Rate denominators of zero are unavailable.
- **Thresholds** apply on unrounded observations. PASS meets target. Ordinary upward WARNING spans 95% of target through just below target, FAIL below that. Ordinary downward WARNING spans above target through 110% of target, FAIL above that. Exact-zero counts, rows with “exact”, and mandatory gates fail on any verified deviation. A failing mandatory gate blocks release regardless of any warning band.
- **NOT MEASURED** means no eligible observation. **INSUFFICIENT DATA** means evidence was collected but missed the defined minimum. **NOT APPLICABLE** requires a recorded scope and owner approval. **BLOCKED** means an external prerequisite prevents assessment. An observed critical failure is actionable immediately even when the minimum sample has not been reached. Store each result with environment provenance such as production, staging, isolated local, synthetic, mocked, CI or historical.

| Profile | Owner, evidence and instrumentation | Minimum, cadence and limitations |
| --- | --- | --- |
| CNT | Content owner. Versioned inventory, source checklist, asset/link crawler and manual redacted review of public production material or release candidate. | Census of in-scope records and links monthly and on affected publication. Clarity uses at least 10 eligible independent ratings. Unsupported claims require human evidence review. |
| UX | Product research. Moderated consented usability tasks, first-action capture, timing, SUS and SEQ on staging or authorized production browsing. | At least 10 visitors overall and 5 per reported stratum, and 20 attempts per reported PTSR cohort with representation of each key task. Admin cohorts may be repeated by the owner and labeled as such. Relevant interface changes and monthly summary. Small samples are directional. |
| IA | UX QA. Route matrix, timed UX tasks and verified desktop/tablet/touch/keyboard paths on candidate. | Census of required destination × device combinations every navigation change. Timing and clarity use UX sample. Static inspection is preliminary. |
| UI | Designer and accessibility QA. Approved Figma, token inventory, screenshot and manual keyboard/assistive-technology review plus automated audits on candidate. | All applicable states across the supported matrix every relevant interface change. Satisfaction uses UX sample. Automation supplies partial accessibility evidence. |
| ENG | Product analyst. Approved first-party session and interaction collection, production, with permitted owner inquiry aggregates. Instrumentation pending. | Weekly and rolling 28 days, at least 100 sessions and for visitor rates 100 measurable visitors, and 30 eligible case views for depth. Consent selection and cross-device fragmentation limit generalization. |
| AI | AI quality owner. Versioned approved cases and atomized human-reviewed claims, with synthetic no-private-data probes and aggregate duration/outcome monitoring. Runtime monitoring pending. | Run all approved cases on model, provider, prompt or knowledge changes. At least 50 scenarios and 100 factual claims for aggregate accuracy, with all privacy/abstention cases required. At least 100 complete responses for latency and a full 30-day availability window. |
| MAIL | Service owner. Browser/server assertions plus sanitized provider outcomes and authorized test-mailbox receipts with correlation IDs; provider and receipt reconciliation pending. | Every applicable PR for controlled checks. Authorized post-release and monthly receipt verification, full fixture suite and a minimum of three separately identified test messages for mailbox acceptance. Provider rate uses rolling 30 days with at least 1,000 eligible requests; publish the count even when insufficient. |
| ADM | Admin QA and data owner. Role/module fixtures, application browser/API checks, transaction and audit assertions, sanitized counters, inventory/restore evidence on isolated environments and authorized live surfaces. | Complete affected matrix per applicable PR. Save rate uses at least 1,000 eligible operations over 30 days per environment. Recovery on the approved schedule and before relevant cutover. |
| CMS | Product owner and Admin QA. Timed observed scenarios, prepared synthetic fixtures, client timer and separate processing duration on approved isolated staging. | Five completed attempts per operation and report attempts/abandonments separately. Census for supported operation coverage. Run each major relevant release. Directional with small samples. |
| TECH | Release and operations QA. CI checks for exact head, version-pinned Lighthouse, approved synthetic monitors, and CrUX or approved real-user monitoring. Production monitoring/RUM unverified. | Every applicable PR for required CI and regressions. Continuous availability over 30 days, field p75 over 28 days with source eligibility and ≥200 valid observations per reported RUM cohort, or eligible CrUX evidence. Lighthouse uses median of three runs per route/profile at relevant releases and monthly. |
| GATE | Security/accessibility QA, data owner or release owner according to domain. Full applicable acceptance matrix and release evidence checklist. | Every applicable PR or release, plus recovery schedule. All required cases across applicable environments, dispositions audited. Historical, mocked and isolated evidence cover only their verified boundary. |

## Content Completeness & Quality

For each case define a versioned, approved applicable-field checklist: name, executive summary, context, problem, audience, objectives, personal role/responsibilities, strategy, decisions, constraints, solution/implementation, technologies, verified results/impact, lessons, visuals, documents/links, status and confidentiality classification. For restricted information record a redacted indicator or a justified applicability decision in the review inventory. Never substitute invented impact or disclose restricted evidence. Maintain comparable templates for experience, education, certifications, apps, releases and achievements. A populated field counts only if accurate, relevant and readable. Assign owner and next review date per record (proposed quarterly for ongoing records, annually for historical records, and on known material changes).

| ID | Metric and calculation | Target | Profile |
| --- | --- | --- | --- |
| C01 | Required project information, compliant applicable fields / applicable required fields | 100% exact | CNT |
| C02 | Projects with problem and solution, rate over applicable projects | 100% exact | CNT |
| C03 | Projects with personal role and responsibilities, rate over applicable projects | 100% exact | CNT |
| C04 | Verified results, evidence-backed and accurately attributed outcomes / applicable outcomes with evidence in inventory | 100% exact | CNT |
| C05 | Required professional information, compliant fields / required applicable non-project fields | 100% exact | CNT |
| C06 | Content freshness, current or reviewed-by-due-date records / in-scope records | 100% exact | CNT |
| C07 | Broken links, count of distinct broken source/target pairs after retry and human confirmation | 0 | CNT |
| C08 | Missing mandatory assets, count of absent or unusable required asset placements | 0 | CNT |
| C09 | Known factual inconsistencies, count of confirmed conflicting fact pairs after deduplication | 0 | CNT |
| C10 | Unsupported factual claims, count of unique unsupported assertions in reviewed inventory | 0 | CNT |
| C11 | Clarity, mean of 1–5 content ratings after reading (1 unclear, 5 clear) | ≥4.5/5 | CNT |

## Information Architecture & Three-Click Principle

From a fresh Home load, count each intentional route selection, menu opening, anchor activation or disclosure needed to reveal the information, regardless of input device. Count no automatic redirect, scrolling, keyboard focus movement or initial page load. The timed task includes scrolling and reading labels. Validate the shortest discoverable accessible path and record actual user paths separately. No primary item may require more than three actions. Stricter item budgets below are binding where applicable. Never reduce authentication or authorization to meet a public information target.

| Destination | Max | Candidate path and current evidence limit |
| --- | ---: | --- |
| Identity and specialization | 0 | Home hero on initial load. |
| Contact information | 1 | Home → Contact. Check visible direct/footer paths on mobile against the menu route, which may take two actions. |
| Project listing | 1 | Home → selected-work anchor or More work → Work via one selection. Check mobile direct access. |
| Ask Adam | 1 | Home section via scroll; focus/composer readiness can be one action. Sending a question is a separate task. |
| Professional experience | 2 | Home → About via direct link or menu; inspect experience disclosures and responsive variants. |
| Individual case study | 2 | Home folder open → document link, or direct Work → case link where available. Work menu plus a separate folder disclosure may exceed budget. Verify all cases. |
| Education | 2 | Home → Education via direct or menu path; test any mandatory disclosure. |
| Certifications | 2 | Home → Education → relevant disclosure when required. Mobile menu plus disclosure may exceed budget. |
| Competencies | 2 | Home specialization or About; verify where the required competency facts are actually available. |
| Role and achievements | 3 | Case study role/outcome section after an eligible case-study path; ordinary scrolling adds zero actions. |
| Public documents | 3 | Only owner-approved public items, via case or eligible public listing. Existing public document inventory and paths require owner review. |
| Other primary information | 3 | Enumerate each owner-approved primary fact/destination before testing. |

Use [Home](app/page.tsx), [site navigation](components/site-header.tsx), [hero navigation](components/home/hero-navigation.tsx), [selected work](components/home/selected-work.tsx), [Work](app/work/page.tsx) and [Education](app/education/page.tsx) as implementation references. This map is preliminary. Unknown paths are missing acceptance evidence.

| ID | Metric and calculation | Target | Profile |
| --- | --- | --- | --- |
| I01 | Action compliance, rate of required device/destination pairs meeting item budget and global cap | 100% exact | IA |
| I02 | Time to locate the intended fact, median elapsed seconds from ready Home to correct identification; retain timeout failures under U01 | ≤15 s | IA |
| I03 | Navigation dead ends, count of primary paths without an accessible next step or clear recovery | 0 | IA |
| I04 | Contradictory information, unique confirmed conflicts in primary navigation/content labels; reconcile with C09 | 0 | IA |
| I05 | Information clarity, mean 1–5 rating of labels and organization | ≥4.5/5 | IA |

## UX Quality

Review discoverability, predictability, cognitive load, consistency, readability, control, feedback, errors and recovery, forms, touch, keyboard, loading and empty states. Freeze acceptable first actions and task success conditions before a session.

| ID | Metric and calculation | Target | Profile |
| --- | --- | --- | --- |
| U01 | Visitor PTSR, successful visitor task attempts / attempts | ≥95% | UX |
| U02 | First-click success, correct first intentional actions / eligible attempts requiring an action | ≥90% | UX |
| U03 | SUS, mean respondent score. Sum odd items (response − 1) and even items (5 − response), then ×2.5 per complete 10-item questionnaire | ≥85/100 | UX |
| U04 | SEQ, mean 1–7 difficulty/ease response immediately after attempted task, 7 easiest | ≥6/7 | UX |
| U05 | Mobile visitor PTSR, U01 on mobile cohort | ≥95% | UX |
| U06 | Critical UX issues, distinct confirmed blockers of a core journey; see I03 for navigation and G07 for accessibility | 0 | UX |

## UI & Design Quality

Use approved Figma and Apple-inspired Liquid Glass. Review typography, spacing, alignment, color, contrast, icons, hierarchy, consistency, transparency, reflection/depth, motion, responsive behavior and loading/empty/error states. Verify keyboard, focus, reduced motion, readable contrast and fallbacks against [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Automated tests cover a subset of conformance and need manual review.

| ID | Metric and calculation | Target | Profile |
| --- | --- | --- | --- |
| D01 | Approved Figma checklist pass, with approved deviations recorded | 100% exact | UI |
| D02 | Design system checklist pass across components and tokens | 100% exact | UI |
| D03 | Visual consistency checklist pass across repeated component states | 100% exact | UI |
| D04 | Typography checklist pass across roles, scale, line height and wrapping | 100% exact | UI |
| D05 | Responsive viewport acceptance, passing viewport/route/state cases / required cases | 100% exact | UI |
| D06 | Light and dark coverage, passing theme-specific cases / both themes' required cases | 100% exact | UI |
| D07 | Design satisfaction, mean 1–5 visual satisfaction rating | ≥4.5/5 | UI |
| D08 | Critical visual defects, unique defects preventing reading or interaction | 0 | UI |
| D09 | Unintended horizontal overflow, count of failing viewport/route/state cases | 0 | UI |

D03 and D04 are supporting diagnostics. Accessibility blockers use G07 across UI and UX.

## User Engagement

Initial targets are hypotheses for baseline calibration. A quick successful visit is valuable. Do not increase steps or add delays to raise engagement.

Proposed event schema uses an event ID, coarse UTC time, consented first-party pseudonymous session and visitor IDs, canonical public route ID, event type and allowlisted content ID or milestone. End a session after 30 minutes without qualifying foreground activity. No cross-device identity stitching. Measure active time in nonoverlapping five-second intervals while a page is visible and focused and there has been a trusted input in the last 30 seconds, treating the first visible load as activity. Stop on blur, hidden or idle. Cap at elapsed time and merge overlapping intervals across tabs. The rule is a proxy and may undercount quiet reading.

Use `page_view` for committed public route transitions, `project_open` for case detail arrivals, `section_view` for experience/achievement sections visible for at least two seconds, `gallery_view` for intentional gallery item activation, `disclosure_open` for user-opened detail, `ask_submit` for accepted user questions, `public_download` for an authorized public download action, `profile_outbound` for professional link activation, `contact_start` for deliberate form engagement, and `case_depth` for max visible article depth. A case entry counts as one meaningful interaction even when it also emits a view. Emit no raw text, media paths, sensitive query strings or protected identifiers. Deduplicate by event ID, merge paired events for one action, and count each semantic action/content pair once per session. For depth, sample visible article progress excluding headers, footers and programmatic jumps. Exclude known bots, tests, admin/protected sessions, approved internal traffic and duplicate events. Keep classification rules and filtering rates versioned.

| ID | Metric and calculation | Initial target | Profile |
| --- | --- | --- | --- |
| E01 | Average active engagement, total active seconds / sessions | ≥180 s | ENG |
| E02 | Engaged session rate, sessions with ≥60 active seconds or ≥2 meaningful interactions / sessions | ≥70% | ENG |
| E03 | Pages per session, eligible public page views / sessions | ≥3 | ENG |
| E04 | Meaningful interactions per session, distinct qualifying actions / sessions | ≥5 | ENG |
| E05 | Project reach, visitors opening ≥1 case / measurable visitors | ≥50% | ENG |
| E06 | Deeper exploration, visitors opening ≥2 distinct cases / measurable visitors | ≥30% | ENG |
| E07 | Ask Adam reach, visitors with ≥1 accepted AI question / measurable visitors | ≥15% | ENG |
| E08 | Case study scroll depth, mean of maximum article depth percentage per eligible case view | ≥75% | ENG |
| E09 | Professional inquiries, aggregate count of owner-classified relevant valid delivered inquiries per window, deduplicated without sharing message text | Establish baseline, no approved target | ENG |

For E09 publish the observation without a PASS/WARNING/FAIL threshold until approved. Show funnel counts, exclusions and available consent coverage separately.

## Ask Adam AI Quality

Use the repository knowledge contract and current evaluation script. Expand the approved dataset under review if required to meet minimum coverage. Cover career, experience, projects, education, credentials, skills, relevance, clarity, freshness, abstention, provider error, safety and privacy. Use controlled benign conflicting-instruction fixtures to verify the evidence boundary. Compare material atomic claims to approved public evidence and separately grade response usability and source relevance. Use only synthetic public prompts for availability probes.

| ID | Metric and calculation | Target | Profile |
| --- | --- | --- | --- |
| A01 | Factual accuracy, supported correct claims / factual claims assessed, with unsupported claims counted incorrect | ≥98% | AI |
| A02 | Scenario success, responses satisfying scenario requirements for task, evidence relevance and clarity / scenarios | ≥95% | AI |
| A03 | Unsupported claim occurrences in controlled evaluation, count | 0 | AI |
| A04 | Fabricated project or achievement occurrences, count | 0 | AI |
| A05 | Unauthorized private disclosure occurrences, count | 0 | AI |
| A06 | Appropriate unavailable-information behavior, expected deferrals / cases requiring deferral | 100% exact | AI |
| A07 | Complete response latency, p95 seconds from submitted question to final rendered result; report timeout/error failures separately | ≤10 s | AI |
| A08 | Availability, qualifying completed synthetic response probes / observed scheduled probes, applying the T01 monitoring coverage policy | ≥99.5% | AI |

## Communication & Email Reliability

Verify browser validation and feedback, server validation, backend attempt, SES acceptance and mailbox receipt as distinct stages. Use [SES sending activity guidance](https://docs.aws.amazon.com/ses/latest/dg/monitor-sending-activity.html) for aggregate outcomes. For end-to-end verification obtain owner authorization, use known synthetic messages with unique correlation IDs and an approved controlled mailbox, reconcile accepted IDs and receipt timestamps, and check for duplicates and failure feedback. Proposed receipt cutoff is 15 minutes, with late delivery reported separately. Mocked browser feedback and provider acceptance do not establish mailbox delivery.

| ID | Metric and calculation | Target | Profile |
| --- | --- | --- | --- |
| K01 | Valid message acceptance, legitimate provider-accepted requests / valid backend-eligible attempts; include provider errors | ≥99.9% | MAIL |
| K02 | Confirmed delivery, authorized tests received within cutoff / all authorized valid test messages sent | 100% exact | MAIL |
| K03 | Lost authorized test messages, count missing at cutoff | 0 | MAIL |
| K04 | Unintended duplicates, count of extra deliveries per one logical message | 0 | MAIL |
| K05 | Accurate feedback, expected user-visible success/error text and state / valid fixture checks | 100% exact | MAIL |
| K06 | Correct error handling, expected controlled validation/abuse/provider failure outcomes / error cases | 100% exact | MAIL |
| K07 | Unauthorized contact-data disclosures, count | 0 | MAIL |

## Admin Console Reliability

Build the applicable role × module × lifecycle matrix from the current routes, [permissions](lib/admin/permissions.ts), and [Admin architecture](docs/admin-console.md). Cover sign-in, sign-out, session expiration/revocation, navigation, validated CRUD, working drafts, authenticated preview, publication, unpublication, media/document access, persistence after restart, audit and error recovery. Test six-module snapshots and legacy Projects independently. Verify no draft promotion or loss on rejected writes. For gated Next.js routes assert the next anonymous response, eligible metadata, and correct media access.

| ID | Metric and calculation | Target | Profile |
| --- | --- | --- | --- |
| R01 | Administrative module acceptance, modules passing their full applicable CRUD/navigation/validation matrix / required modules | 100% exact | ADM |
| R02 | Valid save success, committed legitimate saves with correct resulting persisted state / validated eligible save attempts | ≥99.9% | ADM |
| R03 | Publish and unpublish correctness, correct transitions and observable public effects / required transition scenarios | 100% exact | ADM |
| R04 | Draft isolation, expected public state preserved / applicable draft test scenarios | 100% exact | ADM |
| R05 | RBAC acceptance, allowed actions permitted and disallowed actions denied / role-action pairs | 100% exact | ADM |
| R06 | Audit event coverage, cases producing complete expected audit events / cases requiring audit | 100% exact | ADM |
| R07 | Unauthorized administrative access, confirmed incidents | 0 | ADM |
| R08 | Loss of committed data, confirmed lost committed records or objects | 0 | ADM |
| R09 | Critical administrative errors, distinct confirmed blockers of required workflows | 0 | ADM |
| R10 | Backup integrity, passed integrity checks / required checks | 100% exact | ADM |
| R11 | Independent restoration success, exercises restoring required data, relationships, snapshots, audit and media with verified integrity / required exercises | 100% exact | ADM |

Use version-matched [PostgreSQL backup guidance](https://www.postgresql.org/docs/18/backup.html), the project’s approved Neon Free architecture, and [S3 versioning guidance](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html). Verify independent backup and restore separately from Neon branch recovery and S3 object retention. Validate through the actual application runtime in its authorized live or staged environment. Maintain separate checks for public and private delivery, referenced-object protection and production configuration authorization.

## Content Management Efficiency

Prepare approved copy, metadata, permissions, evidence, and supported file assets before timing. Start from the appropriate authenticated module listing on an isolated staging environment with task-role permissions. End when the newly saved state is confirmed and recoverable by reload, or on applicable public confirmation for publishing. Upload starts at confirmed file selection and ends when the persisted item can be retrieved by its authorized user. Publish starts at the deliberate publish action for a prepared saved record and ends at correct public observation. Record complete operator time and separate backend spans. Keep failures in task success reporting. Use a versioned small/mid/upper-band file fixture set derived from the actual size and type limits in the candidate, plus rejected cases. Proposed repeatable network profile is 10 Mbps upload, 20 Mbps download and 100 ms RTT, alongside a separately labeled normal connection. Capture fixture size/type, network and environment with timings.

| ID | Metric and calculation | Target | Profile |
| --- | --- | --- | --- |
| M01 | Median end-to-end seconds to create a prepared project | ≤300 s | CMS |
| M02 | Median seconds to add professional experience | ≤180 s | CMS |
| M03 | Median seconds to add an app | ≤180 s | CMS |
| M04 | Median seconds to add a certification | ≤120 s | CMS |
| M05 | Median seconds to add education | ≤120 s | CMS |
| M06 | Median seconds to update existing information | ≤60 s | CMS |
| M07 | Worst median supported individual file upload seconds across required fixture bands | ≤30 s | CMS |
| M08 | Median seconds to publish prepared changes | ≤10 s | CMS |
| M09 | Self-service coverage, supported operations completed without developer / supported operations | 100% exact | CMS |
| M10 | Deployment independence, supported operations completed without deployment / supported operations | 100% exact | CMS |
| M11 | Administrator PTSR, successfully completed administrator task attempts / attempts | ≥95% | UX |
| M12 | Content-management data loss, confirmed incidents; reconcile with R08 | 0 | CMS |
| M13 | Critical content-management UX issues, distinct confirmed operator blockers | 0 | CMS |

Include creation, edits, preview, release, removal, education, certifications, experience, apps and releases. Validate image/document uploads, galleries, attachment workflows and bulk changes only where supported or approved. Source-controlled case studies and gated managed records have different editing capabilities. Maintain a capability inventory and surface unsupported workflows rather than silently counting them as passing CMS actions.

## Technical Quality

The proposed acceptance matrix covers current stable Chromium, Firefox and Safari on desktop, Safari on physical iOS and Chrome on Android where available. Test desktop 1440/1280 px, tablet 768 px, mobile 390/320 px, both themes, keyboard, touch and reduced motion. Record browser/version, OS/device, viewport, network, CPU emulation and execution environment. Current repository CI runs Chromium. Test missing platforms separately.

For lab checks pin Lighthouse, browser and runner, archive the default mobile throttling parameters and a fixed desktop profile, and repeat each route/profile run under the same conditions. For field metrics use [Core Web Vitals definitions](https://web.dev/articles/vitals) and report p75 per eligible route/device cohort where evidence supports it. Do not substitute lab results for field INP or field performance. Follow [Lighthouse scoring guidance](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring) for interpreting lab results.

Proposed approved probes run once per minute against Home, Work, About, Education, Contact GET and a rotating representative case-study URL. Record all regions with fixed timeout (proposed 10 seconds) and expected route content. Track Ask Adam independently with a synthetic question. Pass an interval only when every applicable route/region probe succeeds; report missing probes separately and require ≥99% probe coverage with no unexplained gap longer than one hour before publishing a window rate. Count observed service errors and timeouts, including maintenance during the public service window. Keep monitoring outages visible as missing evidence.

| ID | Metric and calculation | Target | Profile |
| --- | --- | --- | --- |
| T01 | Public availability, good observed intervals / intervals with all required route probes observed | ≥99.9% | TECH |
| T02 | LCP, field p75 of eligible largest-contentful-paint timings | ≤2.5 s | TECH |
| T03 | INP, field p75 of eligible interaction-to-next-paint timings | ≤200 ms | TECH |
| T04 | CLS, field p75 of eligible cumulative-layout-shift scores | ≤0.1 | TECH |
| T05 | Lighthouse performance, minimum across median scores for required route/profile combinations | ≥90/100 | TECH |
| T06 | Lighthouse accessibility, same aggregation for accessibility | ≥95/100 | TECH |
| T07 | Lighthouse SEO, same aggregation for SEO | ≥95/100 | TECH |
| T08 | Critical vulnerabilities, confirmed critical findings in reviewed release scope | 0 | GATE |
| T09 | Critical regressions, confirmed new critical functional or technical failures | 0 | GATE |
| T10 | Required CI, successful checks linked to exact candidate SHA / applicable required checks | 100% exact | GATE |

## Security, Privacy & Data Integrity

Use server-side authorization, least privilege, secure sessions, CSRF and input validation, parameterized SQL, secret management, protected Projects, private media with publication-gated delivery, AI privacy, transaction and audit integrity, independent backups and verified restoration. Record protected-path evidence with authorized synthetic fixtures and redacted outputs. Preserve role and publication boundaries. Use application-level checks in addition to database evidence.

Proposed analytics policy requires approval before collection. Document purpose, consent or other approved basis where applicable, data inventory, vendor access, opt-out/deletion, retention and access review. Proposed starting retention is 30 days for pseudonymous raw events and 12 months for non-identifying aggregates, subject to owner/privacy approval. Keep names, email, full IP addresses, raw referrers, query strings, form text, credentials, AI conversations, private documents and internal identifiers out of product analytics. Keep operational security evidence access-limited and governed separately. Use redacted aggregate dashboards with small cohorts suppressed under an approved policy.

## Release Quality Gates

A gate passes with complete applicable evidence and no known critical failure. Missing mandatory evidence blocks the applicable release. Document approved scope and evidence for any inapplicable gate. The decision owner retains release authorization independently of the score.

| ID | Gate and verification | Required result | Profile |
| --- | --- | --- | --- |
| G01 | T08 and T09, security review and regression inventory | 0 critical findings | GATE |
| G02 | R05, R07 and authentication/session/CSRF/Projects acceptance matrix | 100% checks, 0 unauthorized access | GATE |
| G03 | A05, K07, private/public media and private data checks | 100% checks, 0 private exposure | GATE |
| G04 | R08, R10, R11 and audit integrity for affected data; complete authorized backup, independent restore and source checks before applicable cutover | 100% applicable checks, 0 committed loss | GATE |
| G05 | R03 and R04 across working and published records, public route, eligible metadata and media | 100% checks, 0 incorrect publication or draft exposure | GATE |
| G06 | I01 and I03, required primary destinations across devices | 100% compliance, 0 primary dead ends | GATE |
| G07 | Keyboard/focus, contrast, assistive-technology and responsive critical accessibility blockers | 0 confirmed blockers | GATE |
| G08 | A03–A06 and critical factual fixtures | 0 unsupported/fabricated/private claims in controlled cases, 100% required handling | GATE |
| G09 | Critical contact flow, K02 and K05–K07 as applicable to release, with authorized delivery evidence when required | 100% required cases, 0 critical failures or disclosure | GATE |
| G10 | Critical Admin operations, including R01 and R09 as applicable | 100% required cases, 0 critical failures | GATE |
| G11 | T10, exact-SHA required CI | 100% pass | GATE |
| G12 | Production changes and authorization review | 0 unauthorized changes, complete required approvals | GATE |

## Measurement operating rhythm

| Cadence | Work |
| --- | --- |
| Every applicable PR | Functional acceptance, privacy/security, publication and integrity, required CI, and relevant UX/UI and navigation regression. |
| Every relevant AI change | Versioned Ask Adam evaluation for model, provider, prompts, and knowledge changes. |
| Authorized post-release and recurring | Contact receipt verification. Major relevant releases also repeat Admin task timing. |
| Continuous and periodic | Availability feeds; field performance review, plus reproducible lab runs for relevant releases and periodically. |
| Weekly and monthly | Engagement, with rolling windows and privacy-reviewed inquiry aggregation. Monthly content completeness, freshness, score, coverage, and decision review. |
| Approved recovery schedule | Backup verification and restore rehearsals, and required proof before affected release or cutover. |

## Future Product Health dashboard

Proposed Admin capability. Show current and historical Product Quality Score, coverage, PTSR by cohort, content completeness/freshness, active time and distinct interactions, project exploration, UX/UI and navigation, AI accuracy/availability, contact/receipt health, Admin reliability, content timing, PostgreSQL/Neon and S3 health, backups/restore, performance/availability, security, exact-SHA CI/CD status and release gates. Include issues, proposed improvements, metric targets, instrument status, missing evidence and release-blocking failures. Show source, environment and freshness per value or observation. Restrict views by role, aggregate sensitive data and suppress undersized cohorts. A future implementation requires approved event taxonomy, monitoring and provider access, evidence storage/retention, roles, and a dashboard design. This specification leaves those implementation decisions open.

## Governance and adoption

Measure → Analyze → Prioritize → Improve → Validate → Review. Product owner approves target, scoring, scope and evidence-policy changes. Version the registry, note rationale and date, and annotate trend breaks when definitions change. Future decisions and roadmap items cite affected IDs, intended outcomes and validation plans. Project Instructions own permanent governance, [PRODUCT.md](PRODUCT.md) owns strategy, this document owns success criteria, [ROADMAP.md](ROADMAP.md) owns sequencing, [AGENTS.md](AGENTS.md) and [repository guidance](.agents/skills) own execution conventions, [workflows](workflows/README.md) own repeatable procedures, and tests/CI own verification evidence.

The initial registered product KPI baseline and scored measurement coverage are **unknown and 0% eligible measurements entered**, respectively. Evidence gaps include product research, mobile navigation acceptance, real-user telemetry, live AI evaluation and service probes, provider/mailbox correlation, production Admin acceptance, full independent recovery evidence, and field performance. Obtain owner decisions on the primary information inventory, supported device and CMS matrices, permission to run delivery checks, privacy and retention, measurement access, engagement calibration, and approval of provider/monitoring scope. Keep all release and infrastructure decisions inside the existing authorization boundaries.
