# Admin Console and engineering handbook

The Admin Console manages portfolio content and site configuration through a private
Next.js application. The public site also has source-controlled content. Which data
a public route uses depends on that route's publication and cutover code.

| Guide | Use it to |
| --- | --- |
| [Architecture and security](architecture.md) | Trace requests, accounts, sessions, permissions, validation and audit records |
| [Module reference](modules.md) | Find tables, Admin APIs, public consumers and limitations for each module |
| [Publication and cutover](publication.md) | Follow working edits through publication, parent filtering and rollback |
| [Database architecture](database.md) | Follow schemas, constraints, transactions and driver-specific migrations |
| [Infrastructure and operations](operations.md) | Set up a local environment, understand hosting and database choices, and plan recovery |
| [Neon recovery rehearsal](recovery.md) | Review owner inspection evidence, runner and vault history, and live recovery gates |
| [Testing and release evidence](testing.md) | Reproduce local, CI, disposable PostgreSQL and browser checks |
| [Development history](history.md) | Trace implementation, defects, PRs and historical CI |
| [Current status and roadmap](status.md) | Identify release, recovery and operational dependencies |

## Product and engineering references

Use [PRODUCT.md](../../PRODUCT.md#product-ecosystem) for Admin scope,
[METRICS.md](../../METRICS.md#admin-console-reliability) for reliability and
acceptance, and [ROADMAP.md](../../ROADMAP.md#initiative-register) for priorities
and sequencing. RD-02 through RD-06 cover runtime, recovery, storage, cutover
and editorial acceptance. Use the [administrator persona](../../customers/personas/administrator.md)
and [usability protocols](../../customers/usability-tests/README.md) to plan
editorial sessions. The persona remains a hypothesis.

[AGENTS.md](../../AGENTS.md) and the [repository Engineering Skills](../../.agents/skills)
govern engineering work. Follow [Implementation](../../workflows/ship-and-learn/implementation.md),
[Release Readiness](../../workflows/ship-and-learn/release-readiness.md),
[Production Validation](../../workflows/ship-and-learn/production-validation.md)
and [Impact Measurement](../../workflows/ship-and-learn/impact-measurement.md)
for candidate, release and outcome evidence.

## Scope and maintenance

The implementation reference is the GitHub `main` tree at
[`4a6b6f9`](https://github.com/wisheradam/adamwisher-portfolio/commit/4a6b6f9c6441fe82a4836f653f1fa03a30175c31), reviewed November 29, 2026. The Admin runtime and test workflow have no changes since the previous handbook baseline.
The operations and history guides identify the separate deployed revision and open
drafts. [Earlier Admin notes](../admin-console.md) retain their stage-by-stage
evidence, and the [SEO guide](../seo.md) covers the public metadata contract.

When changing a module, update its reference, any publication changes and the
corresponding operations or release evidence in the same review. Use the source
links to check the current handler, migration and public reader. Date live
observations and link to the actual commit or CI run. Keep credentials, private
content, production identifiers that are unnecessary for operation, and recovery
evidence containing data out of this handbook.
