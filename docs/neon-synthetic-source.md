# PR #14 synthetic recovery source

The owner observed three 17-table schemas in `integration-review/neondb`.
The control plane identifies the review branch as a parent-data branch. Fixture
names and table counts cannot establish provenance. The earlier conditional
51-table manifest is stopped. Do not connect the recovery runtime to `neondb`.

## Source decision

| Option | Assessment |
| --- | --- |
| New database on the existing review branch | Preferred if an owner review can establish isolation. Create only `recovery_synthetic_source_pr14_7955d1df` with explicit `TEMPLATE template0`. This retains the exact reviewed direct endpoint and runner egress. A PostgreSQL role is branch-wide, and PUBLIC grants may extend into existing databases. |
| New schema-only branch | Fits the observed 3 of 10 branch slots, subject to runtime usage. It copies schema definitions, so still create the source database from `template0`; stop if the control plane cannot prove data-free creation. Prefer a verified empty non-production parent. A new endpoint and branch ID change the DNS, CIDRs, runner ownership and artifact/approval bindings. This fallback needs a new package. |

Do not create the branch or database in this review. The existing target must
remain independently empty until an approved restore.

## Approved isolated source — December 2, 2026

Neon returned HTTP 412 for schema-only creation because the project contains
the legacy web-access role that owns the existing restore database. The
owner approved a separate Neon Free project instead. The provisioned project
`adamwisher-pr14-recovery-source` (`shiny-credit-38023070`) is in Frankfurt with
PostgreSQL 18. Its only branch, `integration-source` (`br-noisy-salad-bh3vuf6j`),
has no parent. Its direct compute is
`ep-misty-wildflower-bh64dgp7.c-10.eu-central-1.aws.neon.tech` (0.25 CU).
The dedicated `recovery_synthetic_source_pr14_7955d1df` database was created
from `template0`. The catalog reports PostgreSQL 18.7 and zero user relations
before seeding. The existing restore project, database and owning role are
retained. No data was copied from the existing project.

Use the separate-project source and the original isolated restore target
in the next approval package. Migrations, fixtures, temporary roles, trusted
runner credentials and live rehearsal still require the applicable checks
and exact approval fingerprints. The SQL API result is catalog evidence only.

### Source setup and runner checkpoints

1. Match the exact passing candidate SHA and the checksums in the [isolated setup manifest](neon-synthetic-source-setup.json). Recheck the source project, direct hostname, database, `template0` provenance, and empty catalog. Approve this source-only setup separately before writing. Run the normal `npm run admin:migrate` with `ADMIN_DATABASE_DRIVER=neon` and a private direct TLS credential scoped to the exact source database. Verify all five ledger checksums and apply `scripts/neon-synthetic-fixture.sql` with `psql -X -w -v ON_ERROR_STOP=1 --file`. Stop on drift or a partial setup and reconcile the catalog before retrying. The approved fixture has no real login material.
2. Verify the 17-table inventory and compare the normalized schema and row digests with the independent `synthetic_reference` JSON in exact-HEAD Portfolio CI. That reference uses disposable PostgreSQL 18, `template0`, UTF8 and `C.UTF-8`. Match the `pg_dump` version and confirm effective grants across every connectable database, including inherited and PUBLIC grants. The setup manifest contains no credentials. Credential creation or activation still uses the approved private operator flow.
3. Preserve the retained vault and key. Build a code-only archive from the passing exact SHA. The historical runbook requires B approval before uploading a code object. If the object's VersionId must be included in the runner fingerprint, obtain explicit approval for the code-object upload as a separate step before assembling that fingerprint. Do not substitute a previous artifact. The runner package binds the retained vault receipt and key version, the new immutable artifact, native DNS answer sets and `/32` pins, the verified AMI, an expiry at most eight hours away, and independent cleanup access. Apply the approved $0.50–$1.50 estimate without requiring attributable historical spend.
4. Obtain the exact runner, runtime and teardown approvals in sequence. Keep the writer inactive during the recovery snapshot. The source read-only role remains bound to the dedicated source database and the existing isolated target remains the restore destination. Keep the previous project and production outside source setup.

### First-password blocker

Use the independent PostgreSQL 18 reference from the candidate CI run.
Fingerprint queries pin the session to UTC so differing server time zones
produce the same digest for identical timestamp values.

The private credential rehearsal stopped before runner preflight. Both existing
roles were verified disabled, with expired validity and NULL passwords after
the failed attempts. Leave the roles and their ownership intact. The reported
`XX000` is an internal error category. Neither it nor the similar reports in
[Neon issue #12984](https://github.com/neondatabase/neon/issues/12984) establish
the provider-side cause. The [Neon role documentation](https://neon.com/docs/manage/roles)
excludes passwordless SQL-created roles from the managed reset path. The
documented SQL first-assignment route has already failed in this rehearsal.

The [role creation API](https://neon.com/docs/reference/api/branches/create-project-branch-role)
creates a new administrator identity. The [CLI scoped-role options](https://neon.com/docs/cli/roles#create)
use SQL and include grants on future owner-created tables. They do not provide
a control-plane first-password operation for the existing role or satisfy
the fixed source table allowlist and restore-owner requirements.

Resume the existing-role path only when there is a provider-supported
first-assignment procedure with verified private credential input and an
applicable live approval. Reconcile any uncertain outcome from read-only
evidence before retrying. Verify the same role identity, ownership, grants,
login state, expiration, connection limit and session count before binding
credentials to the runner. Keep credentials in the private execution and
version-pinned secret paths. The recovered application still needs isolated
runtime acceptance after the data and schema match.

### Superseded schema-only attempt

The owner approved schema-only creation using the independent restore branch as
the schema source, subject to isolation and Free-plan checks. The table above
records the original decision. The archived `integration-review` branch has
`production` as its parent. Accessing that branch can unarchive its ancestors,
so both branches are outside this rehearsal. The existing restore branch is an
independent, non-default PostgreSQL 18 root. Its archived state and lineage were
confirmed in the Neon control plane. The organization reports the Free plan.

Use Neon Console **Schema only**, or the Neon API's explicit `schema-only`
initialization, with the existing restore branch selected as the schema source.
The resulting branch must be an independent root with no parent ID and must
not become the default. Confirm the third root slot is still available before
creation. The connected branch-creation tool only supports copying parent data.
Record the new branch ID and direct compute hostname from the control plane,
and confirm that the restore target is still isolated. The isolated restore
root returned PostgreSQL 18.7 on a catalog-only query and moved to `ready`.
The query confirmed the dedicated restore database exists. It did not inspect
its contents or establish emptiness. The Console returned to the filled form
after submission both before and after activation. The control plane showed no
new branch, with `production` and `integration-review` still archived. Check
the branch inventory before any further attempt to avoid duplicates. If the
Console cannot complete creation, use the private authenticated Neon operator
environment with Neon CLI 4.9.0 or later, which supports suppressing credentials:

```sh
neon branches create --project-id shy-breeze-43898017 \
  --parent br-withered-wildflower-b9dm0qs3 \
  --name integration-source-pr14-7955d1df --schema-only --no-secrets
```

The Create branch API alternative must set `branch.init_source: schema-only`
and the same isolated restore branch ID as `branch.parent_id`. Verify the
returned lineage and direct endpoint before updating runtime pins. See
[Neon schema-only branching](https://neon.com/docs/guides/branching-schema-only)
and [Neon CLI branch creation](https://neon.com/docs/cli/branches#create).

After creation, use the dedicated `template0` database and the catalog,
privilege, fixture and provenance checks below. Update the exact source branch
and endpoint pins in the EC2 plan, protocol, synthetic scope and restored-app
guard, together with their regression cases. Keep the restore target pinned.
Rebuild the recovery artifact from the verified revision and use the actual
immutable object version, fresh endpoint DNS answers and reviewed expiry in
the provisioning package. Historical manifests and fingerprints do not approve
the new source, runner, live recovery or cleanup. The approved estimate for the
existing one-runner scope is $0.50–$1.50 per run. Revisit the estimate if scope
or expected costs materially change. Preserve the retained vault and identity.

## Historical setup approval (superseded)

The following sequence records the original setup package. Use the current
branch and cost decision above when preparing its replacement.

Review [the exact manifest](neon-synthetic-source-approval.json) and verify its
SHA-256 with `sha256sum docs/neon-synthetic-source-approval.json`. This is a
combined setup and metadata preflight approval package. Live recovery still requires the existing
explicit approval of the observed runtime fingerprint.

1. Verify the exact PR head and its CI, account, project/branch identities,
   stack ownership, vault properties and key VersionId/stage. Check native DNS
   against the full reviewed sets, exact hostaddr pins, SSM, AMI and bootstrap
   attestation. Instance `i-0841611e524956db8` terminated at expiry on
   November 18, 2026. Its runner stack still requires cleanup. The previous
   setup digest is expired. Plan exactly one replacement from the checked-in
   template with an explicit owner-reviewed UTC expiry within eight hours of
   provisioning, and sufficient time for the operator. Before any mutation,
   review the exact controller fingerprints, private ownership receipts,
   native DNS answer sets, current AMI, and updated aggregate cost. The
   $2 planning allowance for the replacement leaves room under the existing
   cumulative $5 ceiling, subject to verified actual or conservative costs.
   Use the controller's failure cleanup for the exact expired stack and
   verify absence before launching the replacement.
2. From the private DBA channel, review effective privileges from catalog
   metadata only. PostgreSQL roles are shared across databases on a branch.
   Review inherited and PUBLIC privileges for connectable existing databases:
   schema USAGE, relation and column access, callable user routines and indirect
   access such as security-definer functions or foreign objects. Abort if the
   intended bare role could reach existing records or if the inventory is
   incomplete. Do not change ACLs on existing databases to make this pass.
3. Use owner SQL with `TEMPLATE template0`; verify the new database name/OID,
   owner, pristine catalog and absence of inherited application schemas. Use
   the normal migration engine against only the new DB, record all five ledger
   checksums, and apply the pinned fixture SQL. Do not import site data or real
   credentials. Record the creation command, trusted operator/time, branch and
   database identifiers, empty-before catalog evidence and artifact SHA.
4. Reproduce schema and row reference fingerprints in a disposable PostgreSQL
   18 database built independently from the same migration and fixture bytes.
   Use the pinned PostgreSQL clients, UTC, and the same encoding/collation.
   The runner calls `core.schema_digest` and
   `scope.rows_digest(core.fingerprint(...))`. Pin those independent values
   and SHA-256 of the reviewed provenance receipt under `synthetic_scope`.
   A source-derived digest alone is insufficient.
5. Use SCRAM, no memberships or elevated role flags, and grant the named
   reader only CONNECT to the new database, USAGE on its public schema, and
   SELECT on the 17 exact tables. Remove PUBLIC CONNECT/TEMP and unneeded
   PUBLIC schema privileges on the new database only, as needed for these
   effective rights. Validate the existing target owner with the same
   checks. Source connection limit is 2, target is 1. Both login expiries
   must be no later than runner expiration.
6. Bind the reviewed passing commit's new source archive by immutable S3
   VersionId and SHA-256; the previously installed artifact has the old
   unrestricted dump path. Install side by side and attest the exact entry
   points before configuring secrets. No IAM, networking or KMS changes
   are needed beyond the reviewed replacement template if the existing pins
   hold. Stop if broader rights are needed. Set exactly one config version
   in the new stack's secret, using the approved private owner interface,
   and pin its unique RECOVERY stage. The provisioning plan must bind
   `retained_key_version` to the retained version. Preserve the vault's run
   ID for ownership and use a clean runner receipt without initializer
   fields. Reuse the existing key version and unique stage, verify effective
   IAM denies writes to it, and bind instance identity to the replacement
   stack resource. No initializer stack is needed. The new archive path
   includes the replacement stack ID digest to avoid reusing an old key.
7. Run catalog-only preflight. It rejects legacy plans, validates exact
   endpoint/database/role bindings and compares the 17-table inventory and
   normalized DDL with the reference. It does not fingerprint application
   rows. Present the resulting runtime fingerprint for live recovery approval.
   During approved recovery, the runner verifies DDL and expected row
   fingerprint on the same repeatable-read exported snapshot before any
   upload, then dumps only the 17 allowlisted `public` tables, excluding large objects. The existing
   encrypted, versioned archive and transactional restore checks remain.
8. On abort, completion or expiry, disable both dedicated logins, clear
   passwords, terminate only their sessions and verify there are none. Revoke
   the temporary source grants. Do not delete a database or any existing
   schema. Keep the owner-side configuration credentials private. Preserve
   the existing vault and immutable key. Verify runner stack deletion separately
   from scheduled EC2 termination.

See [PostgreSQL template databases](https://www.postgresql.org/docs/18/manage-ag-templatedbs.html),
[pg_dump](https://www.postgresql.org/docs/18/app-pgdump.html),
[Neon branching](https://neon.com/docs/introduction/branching) and
[Neon plans](https://neon.com/docs/introduction/plans).
