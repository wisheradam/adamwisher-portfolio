# Development history and verification

[Handbook](README.md) · [Operations](operations.md)

## Merged milestones

These entries describe the changes on GitHub. Actions runs are evidence for the
listed PR revisions and test environments.

| PR | Merged UTC | Milestone | CI evidence |
| --- | --- | --- | --- |
| [#8](https://github.com/wisheradam/adamwisher-portfolio/pull/8) | 2026-11-13 | First Admin Console, protected editing, previews, explicit publish and audit | [#64](https://github.com/wisheradam/adamwisher-portfolio/actions/runs/43409167409) passed |
| [#9](https://github.com/wisheradam/adamwisher-portfolio/pull/9) | 2026-11-14 | PGlite/Aurora Data API layer, migration, SQLite import, transactional writes and Stage 4 browser checks | [#69](https://github.com/wisheradam/adamwisher-portfolio/actions/runs/43615766217) passed |
| [#10](https://github.com/wisheradam/adamwisher-portfolio/pull/10) | 2026-11-15 | Stage 5 RBAC, persistent sessions, users, modules and Stage 5.2 publication/runtime work | [#91](https://github.com/wisheradam/adamwisher-portfolio/actions/runs/43691338910) passed |
| [#11](https://github.com/wisheradam/adamwisher-portfolio/pull/11) | 2026-11-15 | Repository engineering guidance and skill checks | [Validation notes](../engineering-skills-validation.md) |
| [#12](https://github.com/wisheradam/adamwisher-portfolio/pull/12) | 2026-11-15 | Published-only SEO eligibility, social metadata and sitemap checks | [SEO guide](../seo.md) |
| [#13](https://github.com/wisheradam/adamwisher-portfolio/pull/13), [#15](https://github.com/wisheradam/adamwisher-portfolio/pull/15) | 2026-11-15 / 2026-11-16 | Public Work uses glass folders with static case studies. The follow-up keeps Work usable without a database cutover. | [#103 for PR #15](https://github.com/wisheradam/adamwisher-portfolio/actions/runs/43761913689) passed |

Read the [historical stage notes](../admin-console.md) for original constraints
and checkpoint detail. Stage 1 authentication and the earliest descriptions of
the Admin menu are superseded by the implementation described in this handbook.

On November 29, PRs [#18](https://github.com/wisheradam/adamwisher-portfolio/pull/18),
[#19](https://github.com/wisheradam/adamwisher-portfolio/pull/19),
[#20](https://github.com/wisheradam/adamwisher-portfolio/pull/20),
[#21](https://github.com/wisheradam/adamwisher-portfolio/pull/21) and
[#22](https://github.com/wisheradam/adamwisher-portfolio/pull/22) merged the
product strategy, metrics, roadmap, customer evidence and workflows.
Read-only Amplify metadata confirms the corresponding successful builds
58–62. Those documentation releases leave the reviewed Admin runtime unchanged.

## Open work

Current PR heads and draft states were rechecked on November 29, 2026. Test results and operator observations retain their original dates and environments.

| Draft PR and head | Implemented evidence | Outstanding gates |
| --- | --- | --- |
| [#14 · Neon/PostgreSQL](https://github.com/wisheradam/adamwisher-portfolio/pull/14) · `28e7eefb3d5c3786da395a0a2570b8c7853a9339` | [Exact-head CI #129](https://github.com/wisheradam/adamwisher-portfolio/actions/runs/44359108115) passed the disposable PostgreSQL/age recovery checks, nine owner-inspector tests and 59 browser tests. Reviewed [operator evidence](https://github.com/wisheradam/adamwisher-portfolio/pull/14#issuecomment-6986241009) records local libpq 16.15 checks. | The [November 22 owner-side inspection](recovery.md#november-22-owner-inspection) completed and the original permissions were restored. R2 teardown subsequently completed. A fresh replacement decision, live runtime and independent restore acceptance, source provenance and production activation remain open. |
| [#16 · private S3 media](https://github.com/wisheradam/adamwisher-portfolio/pull/16) · `24aa5f61b8d79ab3189d2537271f5b7c2e05e165` | [Exact-head CI #106](https://github.com/wisheradam/adamwisher-portfolio/actions/runs/43767413951) passed on that PR revision. | Stacked on the Neon branch. Reconcile with current base and rerun gates before release. Production bucket, least-privilege permissions, media import and live delivery/recovery acceptance are unverified. |

Amplify job 57 is historical. The November 29 read-only check confirmed job 62 for the current main merge commit. Both #14 and #16 remain outside that release. The recovery vault is separate from the proposed portfolio upload bucket.

## Implementation details and defect history

| Change | Engineering impact |
| --- | --- |
| [PostgreSQL data layer](https://github.com/wisheradam/adamwisher-portfolio/commit/8dbab54) | Added a common Store boundary, migration command and a path to reconcile earlier SQLite content. |
| [Persistent roles and Apps lifecycle](https://github.com/wisheradam/adamwisher-portfolio/commit/3ad535c) | Moved authentication to database-backed users and sessions and introduced scoped role checks. |
| [Legacy snapshot backfill](https://github.com/wisheradam/adamwisher-portfolio/commit/3fca5c4) and [atomic snapshot integration](https://github.com/wisheradam/adamwisher-portfolio/commit/92518e9) | Preserved eligible legacy content while preventing a migration rerun from resurfacing unpublished records. Put content, snapshot and audit in the same transaction. |
| [Database-free Work fix](https://github.com/wisheradam/adamwisher-portfolio/commit/82d6cb8) | Restored the public Work path when database cutover is absent, using source-controlled case studies and shared folders. |
| [Tracked Neon migrations](https://github.com/wisheradam/adamwisher-portfolio/commit/720f7fc) and [historical adapter follow-up](https://github.com/wisheradam/adamwisher-portfolio/pull/14#issuecomment-6907923321) | Added checksum/ledger protection and bounded a hanging WebSocket close observed during live testing. WSS and application acceptance remain live gates. |
| [CloudFormation ownership fix](https://github.com/wisheradam/adamwisher-portfolio/pull/14#issuecomment-6951963267) | Used exact stack and operation IDs to join creation token events with operation headers after AWS returned them separately. |
| [Inspector guard hardening](https://github.com/wisheradam/adamwisher-portfolio/commit/28e7eefb3d5c3786da395a0a2570b8c7853a9339) | Serialized operators and kept the watchdog readiness probe read-only during baseline drift. |

## Engineering checks

Use [the testing guide](testing.md) and [main workflow](../../.github/workflows/ci.yml) to reproduce lint,
TypeScript, build, migration/publication regressions, local Admin data and security
tests, knowledge reconciliation, SEO HTTP checks and Playwright Chromium.
The workflow seeds a disposable database, bootstraps a test user and uses
synthetic data. Browser coverage on Chromium does not prove Safari or real-device
support. Database adapter mocks and SQL compatibility checks do not prove live
Neon or Aurora behavior.

Record the candidate SHA, expected deploy trigger, exact CI job, test data scope,
rollback plan and live acceptance before approving a release. Check Admin role
boundaries, direct public URLs, sitemap and metadata, draft isolation, media
access, data persistence and restore. Recheck Amplify automatic builds and the
approved database and media configuration before any merge.
