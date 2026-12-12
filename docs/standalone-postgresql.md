# Standalone PostgreSQL

## Architecture and hosting decision

The Admin Store uses parameterized PostgreSQL queries and one checked-out
connection per transaction. The process pool allows four sessions with a
10-second idle timeout. Budget four sessions per warm process, plus migration,
backup and operator connections. Grant the runtime SELECT and INSERT on the
audit table and keep ledger access with the migration role. Rehearse the aggregate budget under hosted
concurrency before cutover. Use a task-local read/write login with explicit
schema and table grants, a separate migration and restore owner, and a
read-only backup role with the required table and sequence privileges. Keep
credentials in a server-side secret store and validate TLS against the actual
DNS name and trust root. Use private PostgreSQL routing and security-group
ingress limited to the application compute. Preserve existing AWS service
egress for the Contact flow and S3 media. PGlite and Aurora Data API remain
available. [node-postgres TLS](https://node-postgres.com/features/ssl)

The read-only AWS checkpoint located the production domain on Stockholm
(`eu-north-1`) Amplify Hosting `adamwisher-site` (WEB_COMPUTE), sourced from
the portfolio repository. Main auto-build was enabled. The follow-up inventory returned only a main
branch on both apps, with no automatic branch creation, PR preview or webhooks. There were no
`ADMIN_DATABASE*` environment key names and the observed compute role allowed
SES SendEmail and DynamoDB UpdateItem. Stockholm had one VPC and three subnets,
with no listed NAT Gateway. The Frankfurt (`eu-central-1`) Amplify app had
no domain attachment. The regional inventory found a Frankfurt running
`t4g.small` with IMDSv2 and an encrypted 10 GiB gp3 volume, three live
Lightsail instances there (one WordPress and two Ubuntu), and a Lightsail
instance in Virginia. No RDS instances were returned. Two Lightsail regional
endpoints were unavailable during inventory. Resource ownership, utilization,
available capacity, role eligibility and database reachability require
separate verification before reuse.

AWS lists private VPC resources as unsupported on the current Amplify Hosting
product. Its network connector is available on Amplify **Gen 3**. No live
PostgreSQL connection from the current app was tested.
An SSR compute role authorizes AWS API calls. Private PostgreSQL routing requires
a supported runtime network attachment or moving the SSR workload into the
database network. A public PostgreSQL endpoint would require a verified,
restricted source network and fails the current private connectivity
requirement. [Amplify comparison](https://docs.aws.amazon.com/amplify/latest/userguide/amplify-gen3-vs-amplify-hosting.html), [network connectors](https://docs.aws.amazon.com/amplify/latest/userguide/customize-your-app-vpc.html), [SSR compute roles](https://aws.amazon.com/about-aws/whats-new/2025/02/amplify-hosting-iam-roles-ssr-applications/)

| Option | Estimated incremental USD/month | Conditions |
|---|---:|---|
| Reuse Frankfurt EC2 or Ubuntu Lightsail | Potentially $0 base compute | Owner must verify spare RAM/CPU, encrypted storage, process isolation and backup capacity. Run SSR and DB on separate private interfaces or local processes on the same approved host. Keeping the present Stockholm Amplify runtime requires a separately verified private route. Co-hosting changes the release and availability model. |
| New Stockholm EC2, t4g.small + 20 GiB gp3 | $14.23 base, +$3.65 if one public IPv4 is required | Private database, OS and PostgreSQL patching, monitoring, encrypted storage, off-host recovery. Excludes the runtime connectivity layer and any CPU surplus, transfer or snapshots. Single node. |
| New Lightsail Ubuntu, 2 GiB | $10 IPv6-only or $12 with IPv4 | Pricing for a self-managed host. Viable with approved SSR co-location or verified routing, DNS and egress. Backups and operations are additional. Single node. |
| New Stockholm RDS for PostgreSQL, Single-AZ db.t4g.micro + 20 GiB gp3 | $14.08 base | Requires a same-region VPC with suitable subnets and an SSR route. Managed patching, backup and PITR. Benchmark the 1 GiB instance and connection capacity. Single-AZ still has outage and maintenance exposure. |
| Aurora PostgreSQL Serverless v2 + Data API | Usage-based, approximately $10.50 compute at 0.5 ACU for 5 hours/day for 30 days at $0.14/ACU-hour, plus storage, I/O, secrets and requests | Viable design for retaining Amplify Hosting through authenticated HTTPS, subject to engine/region support, IAM, capacity and hosted tests. At 0.5 ACU continuously the Stockholm rate yields $51.10 compute over 730 hours. Frequent SSR reads and cold resume may defeat the budget or latency target. Physical networking is still required for direct backup and restore tooling. |
| Existing Neon Free baseline | $0 within free limits | Managed scaling and recovery window with vendor dependency and plan limits. Historical account metadata and current published plan limits can differ. |

EC2 and RDS base totals use 730 hours and AWS Price List Stockholm rates.
Aurora Standard storage was quoted at $0.11/GB-month.
Lightsail uses the returned 2 GiB Linux bundle prices. Estimates exclude tax,
labor, backup storage and connectivity. Gen 3 Pro lists $20 per month before
VPC egress costs, already above the provisional $15 target. Retaining the
existing Amplify app without a confirmed private route makes Aurora Data API
the first managed option to cost and test, with native PostgreSQL for
independent recovery. If provider-independent runtime transport is required
in production, evaluate private RDS or existing-host reuse with a separately
approved SSR hosting decision. No end-to-end architecture within $15 has
been verified. [Amplify pricing](https://aws.amazon.com/amplify/pricing/),
[EC2 pricing](https://aws.amazon.com/ec2/pricing/on-demand/),
[Lightsail pricing](https://aws.amazon.com/lightsail/pricing/),
[RDS pricing](https://aws.amazon.com/rds/postgresql/pricing/),
[Aurora pricing](https://aws.amazon.com/rds/aurora/pricing/),
[Aurora auto-pause](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2-auto-pause.html),
[Neon plan](https://neon.com/pricing)

## Recovery and migration

1. Inventory authoritative sources privately after approval. Verify source
   provenance, server/client versions, encoding, collation, extension support,
   schemas, ledger checksums, RBAC roles, source-derived content, publication
   and media inventory. Track ownership and ACL definitions separately from
   data. Validate all referenced S3 object keys and versions, retaining their
   recovery evidence separately from the database archive.
2. Run native tools from an approved private runner using `PGSERVICEFILE` and
   a protected credential file, never credentials as CLI arguments. Select and
   attest source and empty target independently. Pin PostgreSQL client at
   least to the source major and verify target compatibility. Use a consistent
   snapshot for dump and fingerprints, or pause all writers during final
   reconciliation. Sequences are outside MVCC, so verify their state with
   writers paused. Keep a signed manifest of archive hash and immutable version,
   row counts, deterministic per-table digests (including migration, audit and
   publication rows), schema fingerprints, sequences and media versions.
3. Write an encrypted custom-format backup directly to an archive, using an
   age public recipient. Keep the recovery identity offline or under separate
   custody. Preserve destination object version IDs. Begin with a 12-hour
   schedule, 30-day retention and alerts for missed jobs or backup age
   approaching 24 hours. Use private, versioned off-host storage and restrict
   backup writer and restore-reader roles. Keep host-level snapshots or PITR
   where supported, alongside portable logical archives.
4. Restore into a fresh isolated PostgreSQL instance from the pinned archive
   and independent identity. Fully authenticate the ciphertext before invoking
   `pg_restore --single-transaction --exit-on-error --no-owner --no-acl`.
   Reapply reviewed ownership, grants and role credentials, then compare the
   complete manifest, verify FK constraints and check the next sequence value.
   No global roles are carried by `pg_dump`. The synthetic acceptance runner
   exercises this topology and stops the source instance before restore.
   [pg_dump](https://www.postgresql.org/docs/current/app-pgdump.html),
   [pg_restore](https://www.postgresql.org/docs/current/app-pgrestore.html)
5. Record archive acquisition, restore, reconciliation and app recovery
   times independently. Proposed production RPO is at most 24 hours. Proposed
   RTO is 60 minutes with a known-good archive, recovery identity, target and
   operator available. Validate both with a timed representative rehearsal.
   Verify hosted TLS, route and IAM, S3 access, cold start, concurrency limits,
   Admin roles and sessions, audit, public and draft views, SEO, and source
   fingerprint ON/OFF behavior before changing production routing.
6. For approved cutover, pause writes and imports, take the final attested
   backup, restore and reconcile, then point the server-side configuration
   at the new store. Enable source-dependent public reads only against the
   proven fingerprint of that deployment. Keep the old source available
   through the observation period. If rollback is required after any new
   writes, freeze writes and reconcile forward or back first, including new
   sessions, audit rows, publication changes and S3 assets. A code rollback
   alone cannot recover those writes.

For the portable backup and restore steps, provision the named libpq
services and the isolated destination through the approved operator path.
The archive directory should be private and local to the operator. Use
`age` from a trusted distribution and pin the archive version before retrieval.

```bash
set -euo pipefail
umask 077
pg_dump --no-password --format=custom --no-owner --no-acl -d service=backup_source |
  age -r "$BACKUP_RECIPIENT" > "$STAGING_ARCHIVE"
# Publish only after the full pipeline succeeds. Verify the pinned copy at restore time.
age -d -i "$RECOVERY_IDENTITY_FILE" "$PINNED_ARCHIVE" > /dev/null
age -d -i "$RECOVERY_IDENTITY_FILE" "$PINNED_ARCHIVE" |
  pg_restore --no-password --single-transaction --exit-on-error \
    --no-owner --no-acl -d service=isolated_restore
```

## Dependency inventory and decommissioning

| Surface | Standalone branch | Remaining historical surface |
|---|---|---|
| Runtime and manifests | Root install removes `@neondatabase/serverless`, `ws` and `@types/ws`. The runtime driver uses TCP and TLS and rejects the retired driver name. | PR #14 preserves the original driver and version-pinned dependencies for rollback. |
| Configuration and commands | Runtime, migration, bootstrap and integration acceptance use standard URLs. Aurora keeps its Data API path. | Existing environment bindings and provider schedules must be inventoried during approved migration. |
| Tests and CI | Native PostgreSQL acceptance and age replace the vendor recovery test gates. Portable PGlite checks remain. | `scripts/neon-*`, `scripts/test-neon-*`, `scripts/test-ec2-*`, recovery guard and template validation scripts document historical tooling and can be run from pinned PR #14 when necessary. |
| Recovery infrastructure and docs | Independent restore needs PostgreSQL tools, encrypted storage and a separately held identity. No control-plane or WebSocket dependency. | `infra/recovery/`, `docs/neon-*`, and the old recovery handbook retain approval records and escrow/teardown provenance. Retired instructions belong to PR #14's exact revision. |
| Parallel work | Starts at PR #16 so private media and the PR #14 ledger are integrated. | PR #23 overlaps in both npm manifests. Reconcile lockfile changes against its exact head or landed commit, then run a fresh audit and all release gates. |

Once migration, independent real-source restore, hosted acceptance,
reconciliation and rollback have owner sign-off, inventory all consumers,
projects, branches, tokens, secrets, jobs, DNS records, IAM bindings and
recovery storage. Prove zero remaining reads and writes through the agreed
observation period, reconcile billing and preserve archive versions, key
custody, release evidence and the historical PR. Obtain a separate
authorization for each destructive or credential change. Retire application
credentials, schedules and obsolete infrastructure before any approved
project deletion. Verify absence of consumers and residual charges afterward.
