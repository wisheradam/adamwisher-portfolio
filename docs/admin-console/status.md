# Current status and roadmap

[Handbook](README.md) · [History](history.md) · [Recovery](recovery.md)

Status reviewed November 29, 2026, against main `4a6b6f9`, the open draft heads
listed in [history](history.md#open-work), and read-only service metadata.
Public Work returned HTTP 200 and the Admin route reached the sign-in page.
These checks leave authenticated production acceptance open.

| Area | Evidence and boundary |
| --- | --- |
| Admin on main | Account/session controls, roles, content editing, media, settings, audit and six snapshot-backed modules are in main. Isolated tests cover server and browser behavior. Live hosting evidence establishes the Amplify revision. Production Admin login, durable persistence and configured database operation remain unverified. |
| Public reads on main | Static routes, snapshot readers and eligibility gates are implemented. The observed deployment revision matches main. Confirm actual settings and run anonymous smoke tests at release time. |
| Aurora | Data API adapter exists. Historical November 22 inventory returned no cluster in the checked Stockholm and Frankfurt regions. Live transaction, backup and restore acceptance remain open. |
| Neon | Draft #14 includes the PostgreSQL 18 adapter, tracked migrations and recovery tooling. Disposable and metadata checks passed. Live runtime WSS, application RBAC and restart persistence, source provenance, backup and restore remain gates. |
| Recovery | The owner inspected the empty isolated target and verified privilege cleanup. A retained vault exists. R2 cleanup was verified on November 22. The replacement approval window elapsed; a fresh runner decision, synthetic source and full rehearsal remain open. |
| Media | Main persists bytes to local storage. Draft #16 adds private S3 storage and publication-aware delivery. Production bucket policy, role, import, exact media-version recovery and live delivery are pending. |
| Release | Stockholm Amplify main has Auto Build enabled. Review candidate, configuration rollout and rollback together, with separate production release authorization. |

## Candidate evidence

See the [November 29 candidate review](../neon-postgresql.md#candidate-review--november-29-2026)
for the latest read-only observations, acceptance gaps, and fresh approval
sequence. Historical observations above retain their original scope.

## Initiative dependencies

[ROADMAP.md](../../ROADMAP.md#dependencies-and-earliest-safe-sequence) is the
canonical sequencing record for RD-02 through RD-06. For technical release
evidence, use [recovery gates](recovery.md#gates-before-a-live-rehearsal),
[publication checks](publication.md), and [testing](testing.md). S3 draft #16
is stacked on the Neon branch and diverges from its current head. Reconcile the
selected revisions and rerun integration checks before any future S3 release.

## Known gaps

Tokenless legacy mutations lack the stale-edit check. Snapshot revisions describe
the current published record, with no revision browse and restore UI. Audit data
shares the application database. Production identity federation and MFA are
outside the current Admin implementation. Ephemeral media and a failed or
ambiguous cross-service write need independent reconciliation. Automatic EC2
termination leaves other stack resources to verified teardown. These constraints
affect release criteria and recovery ownership.
