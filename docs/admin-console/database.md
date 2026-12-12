# Database architecture

[Handbook](README.md) · [Infrastructure and drivers](operations.md#hosting-and-database-choices) · [Recovery](recovery.md)

The [Admin Store](../../lib/admin/db.ts) exposes parameterized reads and
transactions. PGlite executes against an embedded database on the
configured path. The Aurora adapter uses the Data API and reuses the
transaction ID for the unit of work. Standard PostgreSQL uses verified TLS and retains one pooled connection
through each interactive transaction. Treat a network error around a write as ambiguous
until the intended data and audit state have been checked.

## Schema and integrity

| Migration | Purpose |
| --- | --- |
| [001 Core](../../lib/admin/migrations/001_init.sql) | Migration ledger, Projects, products and audit events |
| [002 Security](../../lib/admin/migrations/002_security.sql) | Users, sessions, login-attempt limits and security indexes |
| [003 Apps publishing](../../lib/admin/migrations/003_apps_publishing.sql) | Product lifecycle, presentation fields and link metadata |
| [004 Modules](../../lib/admin/migrations/004_modules.sql) | Media metadata, Experience, Education, Certifications, Releases, Timeline, SEO, redirects and flags |
| [005 Snapshots](../../lib/admin/migrations/005_publication_snapshots.sql) | Current published content keyed by entity type and record ID, with a conservative backfill |
| [006 Record attachments](../../lib/admin/migrations/006_record_attachments.sql) | Ordered Project and App Media Library associations |

```mermaid
erDiagram
    ADMIN_USERS ||--o{ ADMIN_SESSIONS : authenticates
    ADMIN_USERS ||--o{ MEDIA_ASSETS : uploads
    PRODUCTS o|--o{ RELEASES : references
    PROJECTS o|--o{ RELEASES : references
    PRODUCTS o|--o{ TIMELINE_EVENTS : references
    PROJECTS o|--o{ TIMELINE_EVENTS : references
    RELEASES o|--o{ TIMELINE_EVENTS : references
    MEDIA_ASSETS o|--o{ EXPERIENCE : illustrates
    MEDIA_ASSETS o|--o{ EDUCATION_RECORDS : illustrates
    MEDIA_ASSETS o|--o{ CERTIFICATIONS : illustrates
    MEDIA_ASSETS o|--o{ RELEASES : illustrates
    MEDIA_ASSETS o|--o{ TIMELINE_EVENTS : illustrates
    MEDIA_ASSETS o|--o{ SEO_METADATA : illustrates
```

These are selected physical foreign keys. Sessions reference users. Releases
require at least one Project or product. Timeline can reference Projects,
products and Releases. Audit points to actor and entity by application
identifiers. Published snapshots use polymorphic entity keys and can also
hold media IDs in their payloads. Application checks protect those references
in addition to the SQL constraints. Slug, email, path, storage-key and flag
uniqueness constraints apply where specified by the migration.

Lock the working row before an update that checks version or changes
publication state. Commit the working change, snapshot and audit together.
Use bound values and checked identifier allowlists. The driver must preserve
parameter order and transaction context, including when an audit write
fails. See [publication and rollback](publication.md) for stale-edit behavior.

## Migration contracts

On the deployed pre-Neon baseline, the explicit command runs each ordered file transactionally and
records the version. Reruns replay the reviewed idempotent SQL. Draft #24
adds checksum validation, a transaction-scoped ledger lock and skips an
applied version. A legacy row with a missing checksum is pinned to the
reviewed file without replay. Do not modify historical files, run competing
migrators or apply a migration during a build. Before any authorized
migration, verify the explicit environment, eligible restore point, tested
version, change compatibility and after-state ledger.

## Runtime isolation

Use a pool-scoped runtime role and a separate direct migration and recovery
identity. Verify hostname and certificate with `sslmode=verify-full`. Confirm
source provenance, privileges and destination scope before transferring data.
See the [standalone PostgreSQL runbook](../standalone-postgresql.md).

The [pinned PR #14 history](https://github.com/wisheradam/adamwisher-portfolio/tree/7864d3437635f21f8e5123bdcd707c1469c4e50c)
retains the earlier Neon decisions, metadata and recovery-tool evidence.
