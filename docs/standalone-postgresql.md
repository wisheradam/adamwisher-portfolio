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
| Tests and CI | Native PostgreSQL acceptance and age replace the vendor recovery test gates. Portable PGlite checks remain. | The [pinned PR #14 tree](https://github.com/wisheradam/adamwisher-portfolio/tree/7864d3437635f21f8e5123bd707c1469c4e50c) retains the historical scripts, tests and infrastructure. |
| Recovery infrastructure and docs | Independent restore needs PostgreSQL tools, encrypted storage and a separately held identity. No control-plane or WebSocket dependency. | Historical source scope, approvals and recovery instructions are retained in the pinned PR #14 tree and the recovery handbook. |
| Parallel work | Starts at PR #16 so private media and the PR #14 ledger are integrated. | Released PR #23 and PR #25 dependency changes are incorporated. Verify both audit scopes on the final candidate. |

Once migration, independent real-source restore, hosted acceptance,
reconciliation and rollback have owner sign-off, inventory all consumers,
projects, branches, tokens, secrets, jobs, DNS records, IAM bindings and
recovery storage. Prove zero remaining reads and writes through the agreed
observation period, reconcile billing and preserve archive versions, key
custody, release evidence and the historical PR. Obtain a separate
authorization for each destructive or credential change. Retire application
credentials, schedules and obsolete infrastructure before any approved
project deletion. Verify absence of consumers and residual charges afterward.

## Consolidated release candidate and hosting decision

### Integration checkpoint

The consolidated candidate incorporates the deployed main revision
`34c7687ff86dc35e64838c0baa54f7b8ddedca97` into Draft PR #24 by a
fast-forward publication of a merge commit. Main's complete locked dependency
graph takes precedence. The candidate adds only the PostgreSQL and S3
dependency graphs, retaining Next.js 15.5.29, sharp 0.35.5 and source-map-js
1.2.2 exactly. The runtime, recovery harness, and private media configuration
are the existing standalone implementation. The candidate contains both
features without an intermediate Neon deployment.

| PR | Review and retirement plan |
|---|---|
| #24 | Keep the current draft against the S3 branch until the owner approves retargeting to main. After retargeting, review the full main-relative diff, verify the new merge-ref CI, and obtain separate merge and deployment approvals. |
| #16 | Preserve the draft, branch and private S3 review evidence. Use its pinned revision as the provenance of the media implementation already in #24. |
| #14 | Preserve the draft, branch and Neon recovery evidence. Use its pinned revision for historical review and any separately authorized recovery. |

Once #24 is accepted and the owner verifies the hosted cutover, media
reconciliation and rollback, record the supersession explicitly before
requesting approval to retire #14 and #16. Archive review evidence and keep
pinned revisions available. PR retirement and cloud resource retirement are
separate decisions. Stockholm Amplify reported a successful deploy of main
at the revision above, with main auto-build enabled, auto-branch creation
disabled, PR previews disabled, and zero listed webhooks. A future merge to
main can trigger production deployment.

### Read-only capacity assessment

The December 12 inventory used 14 days of one-hour CloudWatch/Lightsail
aggregates, 336 datapoints per reported metric. Peak is the maximum reported
within the window. Host access, filesystem free space and memory headroom
remain unverified.

| Instance role | Provisioned capacity | CPU mean / peak | Suitability |
|---|---|---:|---|
| Frankfurt production mail EC2 | Graviton t4g.small, 2 GiB RAM, encrypted 10 GiB gp3 | 0.85% / 38.90% | Standard CPU credits stayed above 575 of 576. Ubuntu 24.04, IMDSv2 required, SSM reported Online. Public SMTP, IMAP and HTTPS share the host. Co-hosting puts mail, site and database in one failure and security boundary. Exclude from the production shortlist. |
| Frankfurt 1 GiB WordPress | 40 GB disk | 0.17% / 99.82% | Existing public WordPress workload and publicly allowed SSH. Exclude from the shortlist. |
| Frankfurt 1 GiB Ubuntu demo | 40 GB disk | 0.53% / 41.46% | Low CPU and ample burst balance. The installed workload, peak resident memory, disk headroom and private-media access are unverified. |
| Frankfurt 2 GiB Ubuntu service | 60 GB disk | 0.11% / 46.34% | Strongest reuse candidate on paper, with burst capacity above 99.9%. Existing service ownership, free RAM and disk, public ingress changes and a safe role-based AWS access path remain unverified. |
| Virginia 2 GiB production WordPress | 60 GB disk | 0.84% / 78.39% | Existing unrelated production workload and a different region. Exclude from the shortlist. |

Frankfurt EC2 status failures were zero. The instance-only CloudWatch agent
queries returned no memory or disk-usage datapoints. Lightsail CPU and burst
graphs establish CPU headroom only. Before approving reuse, require the owner
to confirm the Ubuntu service's role, then measure peak resident memory, free
space and disk latency during an isolated test with CI-built Next.js artifacts,
concurrent SSR/image requests, PostgreSQL, and a backup. Allow headroom for
both app versions during restart and restore. Avoid building on the 2 GiB host.
[AWS burstable instances](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/burstable-credits-baseline-concepts.html),
[Lightsail metrics](https://docs.aws.amazon.com/lightsail/latest/userguide/understanding-instance-health-metrics-in-amazon-lightsail.html)

### Decision and cost envelope

**Recommended candidate for an authorized rehearsal: retain Stockholm Amplify
and use a private Stockholm Aurora PostgreSQL Serverless v2 Standard writer
through the existing Data API adapter.** Keep the standard PostgreSQL adapter
for portability and use a private, short-lived operator path for independent
native backups and restores. This avoids a site DNS cutover and leaves the
mail host isolated. Gate production on measured recurring cost and acceptable
cold-resume latency. No option is currently proven secure and reliably within
the provisional USD 15/month incremental budget.

| Consideration | Reuse 2 GiB Frankfurt Ubuntu | Retain Amplify plus Stockholm Aurora |
|---|---|---|
| Monthly cost relative to today | USD 0 for already-paid compute if capacity is confirmed, plus backup storage, requests, logging, transfer, and any disk expansion or credential infrastructure. The existing host bill and residual Amplify rollback cost still apply. | Existing Amplify usage plus about USD 14.55/month in the modeled low-load case. Existing Amplify baseline usage is held constant. At continuous 0.5 ACU the modeled increment is USD 55.15/month. |
| Security | Public TLS reverse proxy on 443. Bind Next.js and verified PostgreSQL TLS to loopback or private networking, with separate OS and DB identities, firewall restrictions, and role-based AWS access for S3 and existing app integrations. Prove this access path before selecting Lightsail. | Private encrypted DB, IAM-scoped HTTPS Data API and Secrets Manager, app role restricted to its cluster and runtime secret, separate migration identity, bucket/prefix-scoped S3 access. Verify all runtime configuration with secrets kept server-side. |
| Availability and operations | One host and one AZ. OS patching, disk pressure, a traffic spike or host failure can affect both services. Owner operates the reverse proxy, DB maintenance, monitoring and restores. | Amplify remains the frontend. Aurora has managed distributed storage and recovery, with a single writer that still has restart, maintenance and cold-resume exposure. A second instance is outside this budget model. |
| Deployment and rollback | Stage behind a test hostname. Switch DNS only after approval and retain Amplify plus a known-good artifact. DNS rollback can be delayed by caches. Reconcile new writes before reverting the database. | Stage through a separately approved preview. Keep the current domain and previous Amplify deployment as app rollback. Keep source and version-pinned media available and reconcile new writes before any DB switchback. |

The Aurora model assumes 75 ACU-hours at USD 0.14 (0.5 ACU for five hours/day
over 30 days), 20 GB at USD 0.11/GB-month, two Secrets Manager secrets at USD
0.40 each, one million storage I/Os at USD 0.21/million, and 100,000 billable
Data API request units at USD 0.35/million. It includes USD 0.05 for Secrets
Manager requests, USD 0.25 for small versioned S3 media and backup storage
and requests, and USD 0.50 as a combined allowance for logging and a short-lived
recovery runner. The allowances depend on actual object sizes, traffic and
network design. The model excludes tax, labor, new fixed-cost networking and
excess backup retention. It uses no free-tier credits.

The budget allows roughly 78 ACU-hours at these non-compute assumptions.
Auto-pause requires a supported engine and configuration, and public page
reads can keep the writer awake. AWS reports typical resume around 15 seconds
and longer after deep pause. Measure public SSR and Admin cold requests,
usage, backup runner access and its real cost before committing to this
architecture. Use cautious retries only when transaction outcome is known.
If the cost ceiling or latency target fails, keep the existing deployment
while the owner evaluates the Frankfurt reuse candidate or revises the budget.
[Aurora pricing](https://aws.amazon.com/rds/aurora/pricing/),
[Aurora auto-pause](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2-auto-pause.html),
[Secrets Manager pricing](https://aws.amazon.com/secrets-manager/pricing/),
[S3 pricing](https://aws.amazon.com/s3/pricing/)

## Minimal release and rollback

December 14–15 AWS rehearsal authorization was revoked. Its resources, scripts
and approvals are historical evidence. The following gates apply to a future
separately authorized release.

1. Keep the production baseline active. Record the candidate SHA and both
   audit scopes, exact merge-ref CI, DB migration checksum inventory and a
   sanitized list of actual runtime and release requirements. Preserve static
   content with `PUBLIC_CONTENT_SOURCE=static`, no knowledge fingerprint and
   `PUBLIC_REDIRECTS_ENABLED=0`. Changing the app release alone does not
   approve data activation.
2. Use the current Stockholm Amplify runtime with a private Aurora PostgreSQL
   writer via the optional Data API if the owner approves measured cost and
   latency. The portable migration and recovery path stays on direct TLS
   PostgreSQL. The existing app's documented network model requires an
   approved runtime change for private TCP access. A fallback is a single
   VPC-capable or co-hosted Next.js runtime with standard PostgreSQL, using a
   suitable vetted existing non-production host only if capacity, isolation
   and short-lived AWS credentials are established. Avoid permanent extra
   rehearsal infrastructure. See the hosting analysis above for cost bounds.
3. Prove the selected hosted path using the smallest isolated synthetic
   smoke and restore check. Verify server environment loading, private DB or
   Data API connectivity, runtime/migration privilege separation, S3 role and
   prefix denies, upload and version retrieval, Admin identity and RBAC,
   publication and unpublish, and a cold request. Time native recovery
   independently. If Data API is selected, measure resume and failure behavior,
   verify query result sizes and transaction/audit handling, and bound spend.
   The $15 recurring target is conditional, and hosted tests must establish
   whether the selected path meets it.
4. Before any approved production migration, review source and target
   identities, data formats, schema/ledger, publication and media linkage.
   Freeze writes, retain the current release/configuration and a source
   snapshot, and record checksums, media key/version/byte count/SHA-256 and
   active references in the same quiescent checkpoint. Verify custody and
   restore of the encrypted dump before migration. Apply the tracked
   migrations once with an isolated direct operator role, compare counts
   and digests, and re-read approved snapshots before enabling public cutover.
   Use S3 versioning and verify the bucket and role separately from application
   deploy.
5. Stop on a missing or replaced media object, migration drift, broken access
   isolation, or unexplained source or audit difference. Roll back application
   output to the known-good deployment and static flags. Keep writes frozen
   while reconciling every post-checkpoint database and media write. Restore
   into a fresh database and expose it only after verification. For
   same-bucket rollback, include the expected `versionId` on every source
   inventory row and require `verify-media-inventory.mjs` to match it.
   Active object versions must be current for normal unversioned delivery.
   If restoration creates a new version, retain the original version and
   record an explicit old-to-new mapping, then reconcile against the
   reviewed new version and byte digest. Never delete later versions to
   force a match. Reopen writes after checks of authentication, publication,
   audit and readable media pass.
6. Take separate owner decisions for production configuration, migration,
   merge, deployment and cutover. Verify main auto-build before a merge.
   Retain PRs #14 and #16 and existing Neon data throughout acceptance and the
   observation period. A later, approved retirement is a separate change.
