# adamwisher.com Product Context and Strategy

## Product Overview

adamwisher.com is Adam Wisher’s professional portfolio. It presents his work in product leadership, complex digital products, AI-assisted experiences, and connected business systems. The site gives visitors several ways to evaluate that work through case studies, professional background, education, and the Ask Adam assistant. Protected Projects and the Admin Console support separate access and content-management needs. [Public site](https://adamwisher.com/) · [Repository](https://github.com/wisheradam/adamwisher-portfolio)

This strategy uses public HTTP observations from 29 November 2026 and the reviewed main baseline [`ae1113d`](https://github.com/wisheradam/adamwisher-portfolio/commit/ae1113dd084301613233934fdcd225eb1895a5a9). Statements about gated features are based on source and release evidence. Audience priorities, strategic outcomes, and success indicators below are proposals for owner review. Case studies are first-party accounts. Their reported outcomes are distinct from this site’s performance.

## Product Vision

Make the portfolio the clearest place to evaluate Adam’s fit for product leadership work that spans strategy, technical decisions, and cross-functional delivery. A visitor should be able to go from a first impression to a relevant example and an informed conversation. As the portfolio grows, the owner should be able to keep public evidence current through a dependable editorial workflow.

## Product Mission

Help people understand the problems Adam takes on, how he approaches them, and what evidence they can use to decide whether to work with him.

## Target Audience

| Priority | Audience | Needs and expectations |
| --- | --- | --- |
| Proposed primary | Recruiters and hiring managers evaluating senior product leadership fit | A quick account of scope and strengths, then relevant evidence of ownership, judgment, cross-functional work, and results where documented. |
| Proposed secondary | Product, engineering, and business leaders exploring collaboration | Examples of decisions and trade-offs in complex systems, AI, and product delivery, plus an easy way to start a conversation. |
| Access-dependent | Authorized reviewers and internal users | A predictable sign-in boundary and access to the specific private project material or tools they are entitled to use. |
| Operational | Site owner and delegated content roles | A dependable way to maintain facts, review working content, publish authorized changes, and trace what changed. |

## User Personas

These are jobs inferred from available journeys and permissions. Their frequency, order of priority, and decision criteria are unvalidated hypotheses. No customer interview or usage dataset was used for this revision. See the [persona hypotheses and evidence framework](customers/README.md).

| Persona | Job to Be Done | Evidence informing the hypothesis | How to validate |
| --- | --- | --- | --- |
| Recruiter doing initial screening | When I have an open leadership role, I want to identify Adam’s product domains and find one relevant example so I can decide whether to contact him. | [Home](https://adamwisher.com/) and [About](https://adamwisher.com/about) offer a short introduction and experience depth. | Observe recruiters completing a role-specific screening task and record where they hesitate. |
| Hiring manager doing a deeper review | When I compare candidates, I want to understand the problem, Adam’s responsibilities, and his decisions so I can ask informed interview questions. | [Work](https://adamwisher.com/work) links to distinct first-party case studies. | Ask reviewers to state what they learned about ownership and cite the passage they used. |
| Potential collaborator | When I have a complex product problem, I want to find a similar example and an appropriate contact path so I can propose a conversation. | The public case studies span several product domains and the site has a [contact form](https://adamwisher.com/contact). | Use scenario-based interviews and record whether relevant examples lead to a clear next step. |
| Authorized reviewer or operator | When I need access to private work or need to update a public fact, I want a clear role boundary and a predictable result. | [Protected Projects](app/projects/page.tsx), [Admin role definitions](lib/admin/permissions.ts), and the [publication runtime](lib/admin/publication.ts). | Run separate access and editorial tasks in an authorized review environment. |

## Product Goals

- **Professional positioning.** Communicate the breadth of Adam’s leadership while showing what he personally owned or decided.
- **Business outcome.** Generate relevant hiring and collaboration conversations through clear contact paths.
- **Visitor experience.** Make it easy to find, read, and verify relevant evidence on mobile and desktop, including with keyboard navigation and reduced motion.
- **Operational control.** Give the owner a sustainable publishing workflow with provenance, access controls, and an audit trail.
- **AI quality.** Help visitors reach useful public evidence with answers that clearly reflect its scope and limitations.

## Product Value Proposition

Visitors can move from a concise professional overview to examples of the work behind it. The portfolio combines early-stage product development, enterprise transformation, data integration, knowledge management, and applied AI. Case studies provide the context for evaluating that breadth. Ask Adam provides a question-led entry point alongside browsing. These are positioning strengths grounded in the site’s content and capabilities. Comparative advantage and visitor preference remain unvalidated. [Work](https://adamwisher.com/work) · [Ask Adam implementation](app/api/ask-adam/route.ts)

## Product Ecosystem

| Surface | Role and evidence |
| --- | --- |
| Public site | Home, About, Education, Work, and Contact were reachable in production. Home and Work provide discovery paths into the case studies. [Home](https://adamwisher.com/) · [Work](https://adamwisher.com/work) |
| Case studies | All six listed routes returned HTTP 200 during review. They cover [Single Source of Truth](https://adamwisher.com/work/single-source-of-truth), [Check2Go](https://adamwisher.com/work/check2go), [INNOVA Knowledge Base](https://adamwisher.com/work/innova-knowledge-base), [business systems transformation](https://adamwisher.com/work/business-systems-transformation), [AI for technical and VIP support](https://adamwisher.com/work/ai-support-assistant), and the [prescription medication marketplace case study](https://adamwisher.com/work/prescription-medication-marketplace). |
| Ask Adam | A homepage assistant for questions about public professional evidence. The production endpoint answered a sample question. Main retrieves curated records, can call a configured LLM, and provides a fallback answer and source summaries. The production provider and answer-quality baseline were unverified. This assistant is distinct from the INNOVA assistant described in the portfolio. [Endpoint](app/api/ask-adam/route.ts) · [Knowledge data contract](data/knowledge/README.md) |
| Protected Projects | Anonymous requests reached a dedicated sign-in page. Main contains a private workspace and an evaluation catalog search that depends on supplied catalog data. Authenticated access and catalog availability in production were unverified. [Workspace](app/projects/page.tsx) · [Product Checker](app/projects/product-checker/page.tsx) |
| Admin Console | The production sign-in page was reachable. Main implements sessions, role-based content editing and preview, publication controls, media, settings, and audit. Authenticated production operation and durable persistence were unverified. [Admin implementation](app/admin) · [Engineering documentation](docs/admin-console.md) |
| Connected services | Amplify hosts the public application in Stockholm. Read-only Amplify metadata matched successful job 57 to the reviewed main SHA and showed Auto Build enabled. The contact handler integrates with AWS SES and Ask Adam has a configurable provider endpoint. A contact form was observed in production and delivery was outside the smoke check. Main contains local PGlite and an Aurora Data API adapter. The Neon and private S3 changes are separate draft work. Read-only Neon metadata confirmed a PostgreSQL 18 project in Frankfurt. Project existence alone does not establish that the application uses it in production. [Contact handler](app/api/contact/route.ts) · [Database adapter](lib/admin/db.ts) · [Neon draft](https://github.com/wisheradam/adamwisher-portfolio/pull/14) · [S3 draft](https://github.com/wisheradam/adamwisher-portfolio/pull/16) |

## Core User Journeys

| Journey | Path | Intended outcome and verification boundary |
| --- | --- | --- |
| Discover | Search or referral → Home or case study → About or Work | Understand Adam’s professional focus and find a relevant example. The public routes and sitemap were observed. Search ranking and referral behavior were unmeasured. |
| Explore work | Home selected work or Work → case study | Understand the problem, contribution, decisions, and evidence available for the case. [Work implementation](app/work/page.tsx) |
| Evaluate professional fit | About → Education or Work → Contact | Connect past responsibilities and training to the visitor’s current need. Distinguish training and exam preparation from awarded credentials. [Education](https://adamwisher.com/education) · [Knowledge data contract](data/knowledge/README.md) |
| Ask a focused question | Home → Ask Adam → response and source summaries → relevant public evidence | Get a supportable answer or an explicit indication that evidence is limited. One live response establishes reachability. Its displayed source summaries included weakly related training records, so citation relevance warrants evaluation. [Answer logic](lib/knowledge/answer.ts) |
| Initiate contact | Contact → request form → feedback | Know how to submit a request and whether it was accepted by the form. Delivery has a separate acceptance boundary. [Contact](https://adamwisher.com/contact) |
| Review private work | Projects sign-in → authorized workspace → permitted item | Keep review material and private tooling behind Projects access. [Projects authentication](lib/projects-auth.ts) |
| Maintain public content | Admin sign-in → edit working content → preview → authorized publish or unpublish | Keep the approved public version stable during edits. For snapshot-backed modules, verify the public result after promotion or removal and retain the audit record. [Publication runtime](lib/admin/publication.ts) · [Admin permissions](lib/admin/permissions.ts) |

## Functional Scope

| State | Capability |
| --- | --- |
| Observed in production | Public portfolio and six case-study routes, Home Ask Adam with a responding endpoint, the Contact form, and separate Projects and Admin sign-in. Apps & Tools loaded with an empty state. History returned HTTP 404. The empty state and HTTP status describe the observed surfaces only. |
| Implemented on main, gated or live acceptance open | Managed public project and app content, app changelogs, history, feature flags, and managed SEO and redirects. Public readers apply route-specific gates. Factual knowledge readers require a source-matched cutover. The six snapshot-backed modules are Experience, Education, Certifications/Training, Apps, Releases, and Timeline. Legacy Projects retain their separate workflow. [Engineering instructions](AGENTS.md) · [SEO architecture](docs/seo.md) |
| Implemented in unreleased drafts | Neon PostgreSQL support and migration/recovery tooling in Draft #14, and publication-aware private S3 storage in Draft #16, stacked on the Neon branch. Production authorization and release gates are open. The engineering handbook in Draft #17 adds operational documentation. |
| Confirmed engineering direction, remaining work | Validate the approved Neon Free direction and durable, private, publication-gated storage. Reconcile source data, prove live application behavior and independent restore, and bring each production decision to owner review. [Draft #14 evidence](https://github.com/wisheradam/adamwisher-portfolio/pull/14) · [Draft #16 evidence](https://github.com/wisheradam/adamwisher-portfolio/pull/16) |

Public release of private catalog data, arbitrary-purpose AI chat, open public registration, and commerce are outside this proposed product strategy. Apps & Tools provides a potential public catalog surface. Public launch scope for individual tools remains an owner decision.

## Product Principles

- Show the context and limits of each claim. Prefer traceable case-study details, distinguish personal contribution from team outcomes, and preserve NDA boundaries.
- Follow the approved responsive design and Liquid Glass treatment with readable controls, semantic structure, keyboard and touch access, and motion and transparency fallbacks. [Design implementation](docs/figma-redesign-implementation.md)
- Keep private Projects, Admin work, and public discovery governed by their respective access boundaries. Publish only eligible content and enforce permissions on the server. [Engineering instructions](AGENTS.md)
- Keep public browsing usable through the supported static content path. Make configured failures diagnosable, and verify updates through the affected visitor journey. [Work route fix](docs/work-page-fix.md)
- Keep AI grounded in approved evidence. Evaluate factual support, source relevance, and behavior when evidence is insufficient. Preserve the distinction between professional experience, coursework, and certifications. [Knowledge data contract](data/knowledge/README.md)
- Treat performance, maintainability, and recovery as product qualities. Reuse the approved design system and publication boundaries and verify changes against observable outcomes.

## Product Constraints

The application uses Next.js App Router, React, TypeScript, and the existing Tailwind and motion design stack. Public case-study URLs, approved Figma layouts, theme behavior, and the Projects/Admin access boundary are established constraints. The current main code has local PGlite and Aurora adapter paths. The approved Neon Free plan governs the proposed Neon rollout. A paid upgrade or new paid resources require owner approval. [Engineering instructions](AGENTS.md) · [Neon draft](https://github.com/wisheradam/adamwisher-portfolio/pull/14)

Data cutover requires an inventory, provenance reconciliation, independent verified backup and restore, isolated application acceptance, and separate release authorization. Preserve atomic publication/unpublication, draft isolation, server-enforced RBAC, and protected media. The durable-media direction requires private delivery and publication eligibility. [Admin documentation](docs/admin-console.md) · [S3 draft](https://github.com/wisheradam/adamwisher-portfolio/pull/16) · [Recovery roadmap in Draft #17](https://github.com/wisheradam/adamwisher-portfolio/blob/8f38b881393de6386bbda043fb37a31bc9e157c4/docs/admin-console/status.md)

## Product Success Criteria

All measures below are proposed. Establish a baseline, owner, collection method, privacy review, and target before using a measure as a release or business gate.

| Outcome | Candidate measure | Proposed evidence |
| --- | --- | --- |
| Visitors find relevant work | Share of observed evaluators who identify a relevant case study and explain why it fits | Consented task-based usability sessions and optional minimized navigation events |
| Professional interest becomes actionable | Owner-classified relevant inquiries and inquiry completion rate where an appropriate denominator is available | Aggregate contact outcomes with bot filtering and a documented definition of relevance |
| AI evidence earns trust | Share of evaluated answers supported by relevant evidence, appropriate deferral rate, and response latency | Versioned question set, source-level review, and aggregated runtime dimensions |
| Published content is dependable | Successful authorized publish/unpublish acceptance, update visibility on the next request, and recovery exercise results | Isolated release checks, authorized environment smoke checks, and recovery evidence |
| Core journeys remain accessible and responsive | Task completion with keyboard/touch and reduced motion, browser regressions, and page performance by device class | Manual accessibility review, browser CI, and measured performance samples |

[METRICS.md](METRICS.md) defines the v1.0 measures, denominators, evidence and targets for these outcomes. Keep product outcomes and their rationale here.

## Product Roadmap

### Current maturity and confirmed direction

The public portfolio and AI question entry point are observable. The engineering path from Admin foundation through publication, SEO, and the public Work fix is recorded in [Admin Stage 5](https://github.com/wisheradam/adamwisher-portfolio/pull/10), [SEO](https://github.com/wisheradam/adamwisher-portfolio/pull/12), [project folders](https://github.com/wisheradam/adamwisher-portfolio/pull/13), and [Work availability](https://github.com/wisheradam/adamwisher-portfolio/pull/15). Admin and managed publication maturity should be assessed in the target environment separately.

The documented direction is to consolidate durable data and media workflows, validate Neon application transport and isolated end-to-end behavior, reconcile existing records, prove an independent restore, and coordinate storage and application release decisions. Drafts and review results supply readiness evidence. Release scheduling and production cutover require owner approval. [Neon draft](https://github.com/wisheradam/adamwisher-portfolio/pull/14) · [S3 draft](https://github.com/wisheradam/adamwisher-portfolio/pull/16) · [Engineering sequence in Draft #17](https://github.com/wisheradam/adamwisher-portfolio/blob/8f38b881393de6386bbda043fb37a31bc9e157c4/docs/admin-console/status.md#engineering-sequence)

### Recommendations for owner review

1. Validate the priority audience using role-specific portfolio reviews. Use findings to decide which examples and decision details deserve prominence.
2. Establish an Ask Adam evaluation set that checks factual support, citation alignment, refusals, and help finding a relevant case study.
3. Agree on privacy-conscious measures and decide whether public Apps & Tools, History, or specific protected review journeys have enough audience value to prioritize.

[ROADMAP.md](ROADMAP.md) owns sequencing, dependencies, initiative ownership and milestone decisions.

## Product Risks

| Risk | Product consequence | Response or evidence needed |
| --- | --- | --- |
| Weak AI source relevance or outdated records | Visitors may draw unsupported conclusions about Adam’s work or credentials. | Test claim-to-source alignment, maintain provenance, and review insufficient-evidence behavior. |
| Private material exposed through content, discovery, or media | Confidential information could become publicly accessible. | Verify anonymous HTML, metadata, asset access, and eligible parent relationships after any publishing change. |
| Draft and public versions diverge incorrectly or recovery fails | The website may show unintended content, or recovery may lose editorial state. | Verify isolated lifecycle cases, source inventory, independent restore, audit integrity, and referenced assets. |
| Configuration or service dependencies change | Managed features or public journeys may be unavailable, and scaling choices may exceed budget. | Reverify actual configuration, cold-start behavior, delivery, and plan limits before release decisions. |
| Motion or glass treatment obscures content | Visitors may be unable to navigate or read the portfolio comfortably. | Verify mobile and desktop rendering, contrast, keyboard and touch, and reduced motion/transparency. |
| Audience assumptions drive premature scope | Effort may go into surfaces visitors seldom need. | Validate audience jobs and prioritize with observed evidence, expected value, and delivery cost. |

## Product Governance

Use the [product workflow playbooks](workflows/README.md) for repeatable product decisions and handoffs.

Adam Wisher is the decision owner for positioning, publication and confidentiality policy, priorities, and production authorization. Proposed workflow for product changes is to record the audience job, evidence, expected outcome, scope, and decision owner before implementation. Technical choices follow repository governance and the authorized task. Admin permissions apply separately to runtime content operations. [Engineering instructions](AGENTS.md) · [Role matrix](lib/admin/permissions.ts)

Maintain this document as the canonical product context for people and agents. Update it when the owner approves a material change in audience, product direction, scope, or product constraints, and cite the decision or observation. Keep implementation details in their owning documents. Store future customer evidence with provenance and access controls, and link approved summaries from the relevant product decisions.

## Sources of Truth

| Authority | Responsibility |
| --- | --- |
| Owner’s Project Instructions | Permanent governance and approval boundaries. |
| This document | Product purpose, audience, strategic outcomes, scope and evidence status. |
| [AGENTS.md](AGENTS.md) and [repository Skills](.agents/skills) | Repository operating rules and engineering methods. Task prompts authorize specific objectives and changes. |
| [Approved Figma file](https://www.figma.com/design/lkL7HRzIdYIoQt5ZMd6Dxd) · [Desktop handoff](docs/figma-desktop.md) · [Redesign implementation](docs/figma-redesign-implementation.md) | Design intent and handoff. The handoff is point-in-time evidence. |
| [Production site](https://adamwisher.com/) · [Live sitemap](https://adamwisher.com/sitemap.xml) · [GitHub pull requests](https://github.com/wisheradam/adamwisher-portfolio/pulls) | Observable availability and development/release history. GitHub branch state and deployed configuration answer different questions. |
| [Admin architecture](docs/admin-console.md) · [SEO](docs/seo.md) · [Knowledge data contract](data/knowledge/README.md) | Technical and content constraints. Check the applicable revision and the owning implementation. |
| [Portfolio CI](.github/workflows/ci.yml) · [GitHub Actions](https://github.com/wisheradam/adamwisher-portfolio/actions) | Verification for the specific candidate and environment exercised. |
