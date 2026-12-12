# Durable media implementation and release gates

## Scope and current status

Draft #24 incorporates private S3 delivery from Draft #16. Deployed storage,
runtime IAM, migration and production cutover require separate approval.
The original media implementation and evidence remain in
[pinned PR #16](https://github.com/wisheradam/adamwisher-portfolio/tree/5018731b91d6a262105ebef168b93015c5e9c5c0).

Read-only inspection confirmed Stockholm Amplify `d1kl8c118pp04s`, WEB_COMPUTE,
main Auto Build enabled and compute role
`arn:aws:iam::533267008693:role/AmplifyCompute-adamwisher-contact`. Its existing
ContactOnly policy scopes SES sending to mail@adamwisher.com and DynamoDB UpdateItem
to adamwisher-contact-limits. The proposal adds a separate policy, preserving both.
No suitable dedicated portfolio bucket was established by the earlier inventory;
unrelated deployment/family-project buckets are not reused without ownership review.

## Application configuration

`ADMIN_MEDIA_DRIVER=s3`, `ADMIN_MEDIA_S3_BUCKET`, `ADMIN_MEDIA_S3_REGION=eu-north-1`,
`ADMIN_MEDIA_S3_PREFIX=media`. No S3 access keys in application config: use the existing
SSR compute role's default credential chain after explicit IAM approval. Clients initialize
lazily; builds perform no S3 operations. Local PGlite review storage remains supported;
PostgreSQL and Aurora require explicit S3 configuration for media writes.

AWS documents a 5.72 MB WEB_COMPUTE response ceiling:
https://docs.aws.amazon.com/amplify/latest/userguide/troubleshooting-SSR.html
S3 uploads are therefore limited to 4 MiB (including headroom for binary response encoding),
and S3 reads are bounded to that size. Local review keeps its previous 10 MiB limit.
Admin receives the effective limit from the server. Oversized legacy files require a
separately approved large-file delivery approach; preserve their backups and never truncate
them to import. Do not claim 10 MB authenticated Amplify file delivery works.

## Security and publication

Existing authenticated Admin upload/read/replace/edit/delete handlers retain their RBAC,
origin checks, file-signature/MIME/extension validation and audit boundaries. File size is
checked before reading its bytes. Object keys are random immutable UUIDs, with no user
filenames in paths; S3 PutObject uses If-None-Match *, AES256 encryption and private/no-store.
No browser credentials, public ACLs, bucket listing, presigned links or direct object URLs.
SDK request bodies/credentials are not logged. S3 response streams are consumed/destroyed.

`GET /api/media/{id}` is the new public delivery boundary. It requires database source
opt-in and a current public Project attachment or approved public snapshot referencing the asset. Factual
Experience/Education/Certification references also require exact knowledge cutover; Release
and Timeline references honor their public flags and parent eligibility. Working Draft
references alone never grant access. Private/protected project body links are not scraped.
Every new request checks eligibility; unpublish removes it. No cross-request eligibility
cache. Downloads already in flight or already saved cannot be revoked. Headers include
private/no-store, nosniff, sandbox CSP and noindex. No credential or object key is returned.

Project and App editors can associate up to 12 distinct Media Library files
per record and save them in order. App attachments are frozen in the published
snapshot until promotion. Project attachments follow the existing live record
model, with publish permission required on edits to an already-published
Project. Draft-only and private files stay behind Admin authentication. The
public download route authorizes the current published reference and retains
the bucket as private. Removal unlinks the file; the Media Library keeps an
asset while any active record or published snapshot references it.


## Failure coordination and recovery

PostgreSQL and S3 are NOT one atomic transaction:

1. Validate and write a new unique object before the metadata transaction.
2. Lock existing metadata for a replacement, check all working/snapshot references, update
   metadata and audit in one database transaction. Referenced assets cannot be replaced;
   upload a separate Draft asset instead. FK locks and the metadata row lock serialize
   reference changes. Unreferenced replacements retain previous immutable objects, with
   old/new storage keys in audit for recovery.
3. On a confirmed rollback, remove the candidate only after an independent successful
   metadata AND audit lookup proves it unreferenced. A commit reply can be lost after
   commit. Unknown outcomes/read failures retain the object for reconciliation.
4. A failed upload does not write metadata. Ambiguous upload failures may leave orphans.
5. Soft deletion keeps physical objects, versions and audit. Referenced deletion is rejected.

Orphan cleanup is an operator procedure, not an installed cron: in a reviewed read-only
inventory, compare bucket keys/versions with ALL current metadata (including soft-deleted
rows) and audit old/new keys. Export a dry-run manifest; quarantine uncertain candidates;
require a grace period and approved deletion. Never expire objects merely by age. Runtime
cannot list buckets or delete object versions. Recovery operators need separately approved
ListBucket/GetObjectVersion privileges; those are deliberately absent from runtime IAM.
Concurrent database/object failures and permission errors require staging acceptance.
No automatic cleanup or version-expiration lifecycle rule is deployed by this proposal.

## Infrastructure proposal, not applied

`infrastructure/media-storage.cfn.json` proposes one generated-name private bucket in
Stockholm, Block Public Access, bucket-owner-enforced ownership, SSE-S3, versioning,
Retain deletion/replacement policies, a TLS-only bucket policy, and one separate inline
runtime policy permitting GetObject/PutObject/DeleteObject only on its media/* objects.
No ListBucket, DeleteObjectVersion, admin IAM permission, ACL or wildcard object access.
Abandoned multipart uploads are aborted after one day. Objects/versions do not auto-expire.
CloudFormation needs explicit CAPABILITY_IAM approval and provisioning budget approval.
Set `RuntimeRoleName` to the exact reviewed role for the selected environment. The
template requires an explicit role so staging cannot inherit the production role by default.
No change set, stack or policy has been created. cfn-lint/schema and security assertions
are review evidence; a live change-set validation and S3/KMS/IAM integration remain gates.

## Stockholm cost evidence (November 15, 2026)

AWS Price List API, AmazonS3, eu-north-1: Standard SKU W3FCBWN4J47P9GU4,
$0.023/GB-month first 50 TB; PUT/COPY/POST/LIST $0.005/1,000; GET $0.0004/1,000.
Versions count as stored bytes. Estimates exclude tax/credits and assume doubled storage
for retained prior versions. No minimum bucket charge; retained storage costs money idle.

| Scenario | Current + retained GB | PUT / GET per month | S3 storage + requests |
| --- | --- | --- | --- |
| Low | 1 + 1 | 1,000 / 10,000 | $0.055 |
| Expected | 10 + 10 | 10,000 / 100,000 | $0.55 |
| Higher | 100 + 100 | 100,000 / 1,000,000 | $5.50 |

Same-region S3-to-application delivery is assumed; validate actual AWS billing topology in
staging. End-user delivery, SSR request/compute and CloudWatch are incremental Amplify
usage, not included in the S3 subtotal. At an illustrative $0.15/GB delivery allowance,
1/10/100 GB add $0.15/$1.50/$15.00; this allowance is not a complete hosting quote.
Budget $1/$5/$25 per month initially for the respective scenarios, with no guarantee:
measure object sizes, version growth, requests, transfer and SSR logs after staging.
Logging/monitoring resources are not provisioned here. Optional S3 access logs would add
storage/requests and require a separate approved destination/retention policy.

## Validation and limitations

The media test injects an object-store client and uses real disposable PostgreSQL-compatible
PGlite metadata transactions. It covers SDK request policy, invalid config/keys, failed
upload, audit rollback, compensation, uncertain retention, immutable replacement,
referenced deletion/replacement, Draft/public/unpublish and cutover privacy. Existing HTTP
security acceptance now checks anonymous published-media delivery, secure headers and
immediate eligibility removal after unpublish. This is NOT a live AWS S3 test.

Full repository CI includes PostgreSQL 18 migration/publication, adapter cleanup,
authentication/RBAC, publication, Work privacy, SEO, browser and responsive acceptance.
No actual S3 bucket or role permissions are available in the approved task scope, so
live upload/download, version restore, compensation and actual Amplify payload acceptance
remain blocked until an isolated staging bucket and scoped access are approved.

## Staging acceptance

Run only in an approved isolated environment with a synthetic database and a dedicated
bucket and runtime role. Record the application SHA, bucket account and region,
runtime role ARN, migration ledger checksums and timestamp in the private rehearsal
record.

1. Compare the actual configuration with the template. Verify all public access
   blocks, bucket-owner-enforced ownership, SSE-S3, versioning and the TLS-only
   policy. Verify the runtime can access only the intended object prefix and lacks
   bucket listing and object-version deletion. Compare retained version and request
   costs with the approved estimate.
2. Upload a synthetic file through the Admin API and verify its version ID, byte
   count, SHA-256 and encryption using the approved operator role. Test anonymous
   direct object access and confirm it is denied. Check the Admin media response
   with a permitted session and confirm anonymous and expired sessions cannot read it.
3. Reference the file in a Draft, publish, then archive the record. Check the public
   URL at each step and check its no-store and nosniff headers when published. Verify
   referenced replacement and deletion return 409 with the file intact. Exercise
   a failed metadata transaction and retain the candidate if commit status is uncertain.
4. Rehearse recovery from a version-pinned object in isolation. Compare its SHA-256
   with the manifest, use a new immutable key for recovered bytes and reconcile
   references in the isolated database before enabling public delivery. Verify
   approved snapshots, working records and audit history. Record the recovery time
   and compare the recovered version with the required recovery point.
   [S3 Versioning](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html)

## Production cutover and rollback gates

Use the [isolated recovery source and restore requirements](standalone-postgresql.md#recovery-and-migration)
for PR #14. Archived branches are excluded from the rehearsal.

Before scheduling production work, inventory the authorized Amplify environments
and any owner-held SQLite, PGlite, media directories, database exports and object
versions. Record provenance, timestamps, schema revisions and coverage gaps.
Treat an inaccessible source as unknown. Reconcile source counts by table and
compare migration checksums, publication and audit records, and active/soft-deleted
media references. Bind each media row and retained audit key to its version,
length and checksum in the private reconciliation manifest. Resolve missing
objects, duplicate identities and FK orphans before cutover.

Run `node scripts/verify-media-inventory.mjs source.json target.json` on the
private manifests. Each document is a JSON array with one entry per storage
key. The source records `key`, `bytes`, `sha256` and whether the object is
`active` in current metadata. The target records `key`, `bytes`, `sha256`,
the selected `versionId`, its `encryption` value and whether that version is
`latest`. Use the UUID filename without the bucket prefix. Hash the retrieved
version's bytes independently of the source checksum. Keep the full version
and delete-marker inventory separately. The comparison outputs counts only
and exits 1 for mismatches or 2 for invalid input. For same-bucket rollback,
include the expected `versionId` in the source entries to require an exact match.
A match also requires active
objects to fit the S3 delivery limit. Reconcile larger legacy local objects
before switching the media driver. Verify source coverage and provider
configuration independently of the offline comparison.

A release requires hosted validation of the selected database driver, native recovery evidence, isolated S3 acceptance,
verified provider budgets and permissions, and separate migration, cutover, merge
and deployment approvals. Before any merge, confirm Amplify's current trigger
settings and identify the last successful deployment and compatible rollback
configuration. Freeze writes for the final export, encrypt and independently
verify the retained backup, then compare the restored schema, row digests and
object checksums before accepting the candidate. Exercise login, RBAC,
publication, public privacy and persistence after restart.

If acceptance fails, close the write window and preserve both stores and all
object versions. Compare writes since the final export before switching either
backend. Use the approved compatible code and configuration rollback, then
verify public and Admin behavior against the reconciled store. Record observed
recovery time and recovery point separately from targets.
