# Admin Console release preparation

The Stage 6 preparation checkpoint is frozen. Use the existing hosted acceptance
plan when separately resumed. This runbook prepares release engineering while
hosted acceptance is pending.

## Integrate and bind the release

On December 14, 2026, remote main was
`786e0c57189653f46820810fca824e797e951689`, an ancestor of the Stage 6
candidate. Both Draft PR heads matched the frozen SHAs below.

1. On an isolated branch, fetch and record current production main, Draft #24
   `a62eec96671cc20a6ceb7a070b095a6c4db86d2c`, Draft #26
   `d3124f5bf6cdaebe57d15b8f930ad43f1576e195`, and Stage 6 candidate
   `99e2e201214e5db6db3af9dc71d20980a60abe84`. Check ancestry before composing
   the release. Bring forward main's security fixes and anticipated merge
   conflict resolutions on the release branch. Preserve the frozen refs.
2. Inspect the full main-relative diff, especially SQL ordering and hashes,
   runtime permissions, build inputs, secret handling, publication flags and
   private S3 access. Record the release SHA, merge-ref SHA, exact-SHA CI,
   both dependency audits and any hosted retest required by the resulting diff.
   Track the existing Ask Adam evaluation result separately.
3. Before seeking merge authorization, confirm Amplify auto-build behavior,
   the known-good deployment and rollback environment. Treat an auto-deploying
   merge as a deployment. Record Stage 6 hosted and independent recovery
   evidence against the resulting runtime/infra changes before release approval.

## Reconcile, migrate and verify recovery

Use a private working directory for manifests, archives and checksums. After
source-access approval, obtain a read-only ledger export from the approved source.
For a ledger with a checksum column the query below emits the tool's JSON shape.
For a verified older ledger lacking that column, substitute `NULL::text AS
checksum`. Use an empty array for clean bootstrap only after independently
verifying that the approved destination has no Admin schema or data.

```sql
SELECT COALESCE(json_agg(row_to_json(m) ORDER BY m.version), '[]'::json)
FROM (SELECT version, checksum FROM admin_schema_migrations) AS m;
```

```sh
node scripts/plan-admin-release.mjs "$RELEASE_SHA" "$LEDGER_JSON"
node scripts/plan-admin-release.mjs "$RELEASE_SHA" "$LEDGER_JSON" "$EXPECTED_MEDIA" "$OBSERVED_MEDIA"
```

The planner reads SQL from the exact commit and lists applied, legacy-unpinned,
and pending migrations. Exit 0 means its supplied evidence matches. Exit 1
requires reconciliation of legacy checksums or media. Exit 2 requires correction
of malformed evidence or ledger drift. For legacy rows compare their schema
and migration provenance before approving checksum pinning. For same-bucket
rollback include the expected `versionId` on every expected manifest row. For a
cross-bucket copy retain the source versions and approve the destination
version mapping separately. Protect active files and all revisions' referenced
media. Evidence captured before the write freeze needs a final delta comparison.

Bind named PostgreSQL services to explicit host, port, database, user and
credential file. Use `sslmode=verify-full` and a trusted CA for remote endpoints.
Use the approved native PostgreSQL path and compatible PostgreSQL tools. Keep
the target disposable and isolated from other writers. Keep a private, read-only
copy of the encrypted archive available for both verification and restore.

```sh
export PGSERVICEFILE=/approved/private/pg_service.conf
scripts/admin-recovery.sh backup source "$ARCHIVE" "$AGE_PUBLIC_RECIPIENT"
scripts/admin-recovery.sh restore empty_restore_target "$ARCHIVE" "$AGE_IDENTITY_FILE" "$ARCHIVE_SHA256"
```

The archive excludes ownership and ACL restoration. Bind approved database
roles and grants separately and test effective privileges. Store the encrypted
archive and its trusted checksum with the release evidence. Keep the decryption
identity and Admin MFA encryption key in separate authorized custody. Time the
restore and document the observed data checkpoint and elapsed time. Compare
against proposed RPO ≤24 h and RTO ≤60 min.

Reconcile schema, migration ledger, deterministic row counts and digests,
sequences, relationships, audit and publication revision state, and versioned
media. Verify MFA with the approved recovery key handling and verify secrets
are available only to the runtime through the scoped binding. Record whether
recovery requires session invalidation and require fresh authentication after
a production rollback.

## Production sequence and owner acceptance

1. Obtain separate approvals for hosting and recurring spend, production
   configuration and source access, migration or clean bootstrap, merge and
   deployment, and public cutover. Maintain existing DNS and the current known
   good deploy. Use the [standalone PostgreSQL runbook](../standalone-postgresql.md#minimal-release-and-rollback)
   for the hosting and rollback procedures.
2. Freeze writes and bind the source, target and release SHA. Capture the
   encrypted recovery point and verify independent restoration and media
   reconciliation. Apply tracked migrations with the isolated operator role
   and repeat reconciliation on the target. Confirm the old application can
   safely use the target before relying on app-only rollback.
3. Deploy with `PUBLIC_CONTENT_SOURCE=static`,
   `PUBLIC_KNOWLEDGE_CUTOVER_SHA` unset and
   `PUBLIC_REDIRECTS_ENABLED=0`. Verify Admin before approving any public source
   change. Record deployment UTC and actual launch UTC when they occur.
4. With owner-approved test records, sign in with MFA. Create a Project and
   App, edit Drafts, upload and download a private attachment, and verify
   reopened records through an independent session. Preview, then publish
   and unpublish the approved records. Check that anonymous Draft and private
   attachment access fails, published views show the intended revisions,
   and Audit reflects the actions. Check persistence after redeployment
   and record owner sign-off. Perform public checks in the isolated preview
   before deploying and use real public changes only after cutover approval.
5. Stop on schema drift, missing or changed media, broken MFA or role
   isolation, publication leakage, or unexplained reconciliation differences.
   Freeze writes, restore known-good application output and static flags,
   and record every write since the recovery checkpoint before any database
   switchback. Restore to a fresh database and reconcile versioned media and
   post-checkpoint writes before reopening. Keep existing Neon data and PRs
   available through the owner-approved observation period. Retirement
   requires separate authorization.
