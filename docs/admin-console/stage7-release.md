# Admin Console release preparation

Stage 6 hosted acceptance, encrypted recovery, rollback and verified teardown
are production release gates. The frozen Stage 6 application remains the
input to that rehearsal.

## Integrate and bind the release

On December 15, 2026, remote main, the two Draft PR heads, the hosted
candidate and the Stage 7 tooling formed a single ancestry chain. Work on
the integrated release is based on the last commit in this table.

| Input | Verified SHA |
| --- | --- |
| Main, including the production and development security fixes | `786e0c57189653f46820810fca824e797e951689` |
| Draft #24, PostgreSQL and private S3 | `a62eec96671cc20a6ceb7a070b095a6c4db86d2c` |
| Draft #26, Admin Console | `d3124f5bf6cdaebe57d15b8f930ad43f1576e195` |
| Stage 6 hosted candidate | `99e2e201214e5db6db3af9dc71d20980a60abe84` |
| Stage 7 tooling baseline | `afbf388c4ac17f0c02ce054c6d6a09401a07791e` |

1. Recheck remote heads before the release decision. Record `RELEASE_SHA`
   from the reviewed isolated branch. Verify each frozen input with
   `git merge-base --is-ancestor "$INPUT_SHA" "$RELEASE_SHA"` and repeat
   against current main. Bring forward any new main changes on the release
   branch and preserve the frozen refs.
2. Inspect the full main-relative diff, especially SQL ordering and hashes,
   runtime permissions, build inputs, secret handling, publication flags and
   private S3 access. Record the release SHA, merge-ref SHA, exact-SHA CI,
   both dependency audits and any hosted retest required by the resulting diff.
   Track the existing Ask Adam evaluation result separately.
3. Before seeking merge authorization, confirm Amplify auto-build behavior,
   the known-good deployment and rollback environment. Treat an auto-deploying
   merge as a deployment. Record Stage 6 hosted, restore, rollback and teardown
   evidence. Compare `git diff --name-only "$HOSTED_SHA" "$RELEASE_SHA"`. Reuse
   hosted results for unchanged runtime behavior and rerun affected live checks
   if subsequent changes invalidate that evidence.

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
node scripts/plan-admin-release.mjs "$RELEASE_SHA" "$LEDGER_JSON" "$EXPECTED_MEDIA" "$OBSERVED_MEDIA" --require-media-versions
```

The planner reads SQL from the exact commit and lists applied, legacy-unpinned,
and pending migrations. Exit 0 means its supplied evidence matches. After
migration, also require both the pending and legacy-unpinned lists to be empty.
Exit 1 requires reconciliation of legacy checksums or media. Exit 2 requires correction
of malformed evidence or ledger drift. For legacy rows compare their schema
and migration provenance before approving checksum pinning. For same-bucket
rollback use the last command, with the expected `versionId` on every manifest
row. The strict check rejects an omitted version even when the bytes match. For a
cross-bucket copy retain the source versions and approve the destination
version mapping separately. Protect active files and all revisions' referenced
media. Evidence captured before the write freeze needs a final delta comparison.

Bind named PostgreSQL services to explicit host, port, database, user and
credential file. Use `sslmode=verify-full` and a trusted CA for remote endpoints.
[PostgreSQL TLS verification](https://www.postgresql.org/docs/18/libpq-ssl.html)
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

## Production release sequence

1. Obtain separate approvals for hosting and recurring spend, production
   configuration and source access, migration or clean bootstrap, merge and
   deployment, and public cutover. Maintain existing DNS and the current known
   good deploy. Use the [standalone PostgreSQL runbook](../standalone-postgresql.md#minimal-release-and-rollback)
   for the hosting and rollback procedures.
2. Record the active deployment, server configuration, source and target
   identities, release SHA and expected public routes. Freeze Admin writes
   and imports. Capture the ledger, source IDs, encrypted recovery point and
   media manifest from the same checkpoint. Prove independent restore
   and reconcile before switching the application. Choose clean bootstrap
   only after verifying the intended target is empty and obtaining approval
   to start without importing previous Admin data.
3. Restore or import the approved source, then run `npm run admin:migrate`
   from the exact candidate with `ADMIN_DATABASE_DRIVER=postgres` and the
   isolated operator's `ADMIN_DATABASE_DIRECT_URL` over verified TLS.
   Re-export the target ledger and run the planner again. Verify identities,
   row counts and digests, sequence state, validated foreign keys, snapshot
   and audit history, and referenced S3 versions. Record any explicitly
   approved source imports and their reconciliation separately. Confirm the
   old application can safely use the target before planning app-only rollback.
4. When separately approved, deploy with `PUBLIC_CONTENT_SOURCE=static`,
   `PUBLIC_KNOWLEDGE_CUTOVER_SHA` unset, `PUBLIC_MANAGED_KNOWLEDGE=0` and
   `PUBLIC_REDIRECTS_ENABLED=0`. Check the exact deployment SHA, Admin, and
   the public baseline. Stage the scoped SSR role and runtime secret references
   from the verified hosted configuration. Verify Admin onboarding and durable
   storage before approving any public source switch. Record deploy UTC and
   actual launch UTC separately.
5. With separate cutover approval, set only the approved public switches.
   Match the factual source fingerprint to the release and its reconciled
   records before enabling managed knowledge. Recheck all affected routes,
   listing and sitemap eligibility, media access, and static fallback where
   intended. Reopen writes after the owner signs off.
6. Stop on schema drift, missing or changed media, broken MFA or role
   isolation, publication leakage, or unexplained reconciliation differences.
   Freeze writes, restore known-good application output and static flags,
   and record every write since the recovery checkpoint before any database
   switchback. Restore to a fresh database and reconcile versioned media and
   post-checkpoint writes before reopening. Keep existing Neon data and PRs
   available through the owner-approved observation period. Retirement
   requires separate authorization. Keep Admin closed while verifying session
   revocation and reconciling post-checkpoint password, role, MFA and recovery
   code changes. Restoring old authentication records can reintroduce old
   credentials and codes. Require fresh owner authentication before reopening.

## Production administrator onboarding and recovery

1. Choose the minimum roles and MFA policy with the owner. For a verified empty
   account table, set `ADMIN_BOOTSTRAP_EMAIL` and a scrypt hash of a privately
   generated owner password, then run `npm run admin:bootstrap` once with the
   same native operator binding after preparation. This command only creates
   the first account. For an imported database, verify the existing owner and
   use its account. Clear bootstrap inputs from the operator environment after
   use. Delivery of temporary passwords uses an approved private channel.
2. Bind the production MFA key via the exact `ADMIN_MFA_SECRET_ARN` and scoped
   SSR role. Keep the matching recovery copy separately from the archive and
   archive decryption identity. Keep secret values out of Amplify build inputs,
   generated output and browser bundles.
3. The owner opens `/admin/login`, selects **Set up an authenticator**, enters
   the setup key in a TOTP authenticator, verifies the current six-digit code,
   then saves the displayed recovery codes offline. Verify a fresh private
   session and ensure the old session is revoked. Use **Users → Add user**
   for approved additional accounts. Each invitee changes their temporary
   password under **Settings** and enrolls MFA. Enforce
   `ADMIN_MFA_REQUIRED_ROLES` for the approved roles after enrollment and
   recovery are verified. Confirm already-enrolled users still require MFA.
4. A user with a lost authenticator selects **Recover with a recovery code**,
   signs in using their password and one offline code, and verifies a new
   authenticator. Save the replacement codes. Check the old code set and
   sessions are revoked and **Audit Log** records the recovery. Exercise a
   destructive recovery drill on a synthetic account in the isolated preview.
5. For lost authenticator and recovery codes, an independently verified
   Super Admin revokes sessions, disables the affected account when the
   last-active-Super-Admin guard permits, and provisions a verified replacement.
   Total administrative lockout or loss of the matching MFA key is an incident
   gate. Preserve the database and keys, freeze changes, and obtain separate
   authorization for recovery. Bootstrap does not reset an account.

Use the production operator's private Bash session for a separately approved
clean bootstrap. Supply the selected password from the owner's password
manager and keep shell tracing disabled.

```bash
(
  set +x
  set -euo pipefail
  read -r -s -p 'Initial owner password: ' owner_password
  printf '\n' >&2
  ADMIN_PASSWORD_HASH=$(printf '%s' "$owner_password" | node -e '
    const { randomBytes, scryptSync } = require("node:crypto");
    const password = require("node:fs").readFileSync(0, "utf8");
    if (password.length < 12 || password.length > 1024) process.exit(1);
    const salt = randomBytes(16).toString("hex");
    process.stdout.write("scrypt:" + salt + ":" + scryptSync(password, salt, 64).toString("hex"));
  ')
  unset owner_password
  export ADMIN_PASSWORD_HASH
  npm run admin:bootstrap
)
```

## Owner acceptance

Use approved synthetic fixtures on the protected Stage 6 preview. For every
module below, create or edit the working record, reopen it in an independent
session, and use **Preview** before publishing. Publish version 1, save a
clearly different Draft, and verify the public reader still returns version 1
without an Admin session. Publish version 2, restore version 1 as Draft from
**Revision history**, and verify version 2 remains visible. Unpublish and confirm the
specified outcome. Check the actor, operation and record in **Audit Log**.
Use the applicable hosted flags in the isolated preview for the public checks.

| CMS module | Owner check and expected public outcome |
| --- | --- |
| Projects | Verify the existing URL and catalog access boundary. Attach two Media Library files, reorder them, and check the approved order and download bytes. A Draft attachment change stays private. Unpublish withdraws the managed publication. |
| Apps & Tools | Create an App with an attachment. Verify listing, detail URL, order and download. Remove an attachment in Draft and verify the approved file remains available until the next publication. Unpublish withdraws the detail and listing. |
| Experience | Edit title, organization and dates. With the matching factual-source fingerprint, verify the approved version on the public surface. Unpublish withdraws the managed record while that source is active. |
| Education | Edit the program, institution and date precision. Check the managed Education view under the matching fingerprint. Unpublish withdraws the managed record. |
| Certifications | Edit a credential and check its evidence link and optional media. Verify the public credential with the matching fingerprint. Unpublish withdraws it. |
| Releases | Link a release to a published App or Project. Check the eligible public listing and verify a release with an ineligible parent is withheld. Unpublish withdraws the release. |
| Timeline | Link a timeline entry to a Release, App or Project. Check History under its enabled preview flag and confirm that ineligible parent records are withheld. Unpublish withdraws the entry. |
| Case Studies | Edit approved copy on one of the six existing records. Verify the existing URL, layout and confidentiality notices. Unpublish restores the source-controlled copy. |
| Knowledge | Approve one eligible fact with its evidence and reviewer attestation. Verify retrieval uses the approved fact only with the matching fingerprint and managed knowledge enabled. Unpublish removes a supplemental fact or restores the source-controlled version of a reconciled fact. |

- **Media Library and permissions.** Verify anonymous access to the Draft file
  fails, the approved version remains byte-identical, and deletion of a file
  referenced only by a retained revision is rejected. Confirm the Editor can
  edit and preview but cannot publish, delete, or manage users. Confirm the
  Read Only role can view the allowed Admin surfaces and cannot mutate or use
  Draft previews. Check server responses as well as the UI.
- **Account and operations.** Verify MFA and recovery in the onboarding flow,
  session revocation, Settings password change, and audit access limited to
  Super Admin. Verify SEO and sitemap eligibility for a published record and
  its withdrawal. After the planned redeploy, sign in again and verify a
  persisted Draft, a publication, its attachment and its audit entry.
- **Sign-off.** Record the exact deployed SHA, environment, owner, UTC time,
  per-module outcome and evidence, and any blocked follow-up. For production
  repeat the read-only checks and verify the owner can sign in. Publish and
  withdraw real records only after separate cutover and editorial approval.
