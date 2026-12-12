# P0 Admin launch and owner acceptance

Draft #24 includes ordered Media Library attachments on managed Projects and
App catalog records. The production login and anonymous access gates are
reachable. Hosted runtime, durable storage, and authenticated production
acceptance remain separate. The cancelled recovery rehearsal remains revoked.

## Attachment behavior

Open **Projects** or **Apps & Tools**, then create or edit a record. In
**Attachments**, search the Media Library and choose a file or upload one.
Reorder with Up and Down, open a private download from the editor, or remove an
association. Save the record to commit the ordered list and its audit event.
A cancelled record edit can leave a new upload available in the Media Library.
Removing an association preserves the file. Delete an unused file only from
the Media Library under the existing role and reference checks.

Use at most 12 distinct PNG, JPEG, WebP, or PDF files per record. Hosted
Amplify delivery limits each file to 4 MiB. App snapshots keep the published
attachment set while an editor works on the next revision. Published Projects
retain the existing owner-controlled live edit model. Saving a Project back to
Draft withdraws the live record and its exclusively linked files. Public
downloads require a current eligible publication and database-source cutover.
An asset shared with another published record can remain publicly accessible
through that publication. For confidential drafts, upload a distinct asset.

App records describe products, versions, and HTTPS destinations. This media
path handles supporting files, while executable distribution belongs at an
approved external download or vendor destination. Larger or executable files
require a separately approved delivery design with file and malware controls,
size and transfer estimates, and download authorization. Keep current
case-study routes and protected Project materials in their existing model.

## Approval package for the minimum preview

One Stockholm scope, with a unique owner-confirmed prefix and a separately
approved time window of at most 24 hours. The resource inventory is:

| Count | Purpose and boundary |
|---:|---|
| 1 app, 1 branch | Access-controlled Amplify WEB_COMPUTE preview on its default hostname, no DNS or production app change. Allow one build and one redeploy of the same approved SHA. Disable auto-branch and PR previews. |
| 1 cluster, 1 writer | Private encrypted Aurora PostgreSQL 18, one Serverless v2 Standard writer at 0–1 ACU, Data API enabled. One synthetic DB. Verify the supported minor in Stockholm immediately before an authorized launch. |
| 1 VPC scope | Two private subnets in distinct AZs and one DB subnet group, DB inbound 5432 only from the isolated recovery runner. Use approved isolated existing networking if suitable. Otherwise use one rehearsal-only VPC with one short-lived runner subnet and route for HTTPS egress. No NAT, proxy, second writer, or production network link. |
| 1 storage bucket | Private S3 bucket, block public access, bucket-owner enforced ownership, HTTPS only, SSE-S3 and versioning. Use one synthetic prefix. Keep recovery credentials out of the application. |
| 1 short-lived runner, 1 root volume | SSM-only arm64 instance, IMDSv2, no inbound rules, encrypted 12 GiB gp3, and ephemeral IPv4 only if required for HTTPS egress. Use native verified-TLS PostgreSQL tools. Restore to a disposable independent local PostgreSQL instance. |
| 1 preview compute role, 1 runner profile, 2 DB login scopes | App Data API transaction/statement calls restricted to the chosen cluster, GetSecretValue on the dedicated app secret, and S3 object actions limited to the synthetic prefix. Runner SSM and narrowly scoped transfer access. Separate DB runtime and DDL/recovery roles and secrets. Retain existing production role grants and credentials. |

The proposed preview ceiling is **USD 10 total**, with an operator stop at
**USD 8** for projected or observed spend and no extension beyond 24 hours.
This is a new approval proposal. Budget data can lag. Using verified planning
rates, 24 hours at 1 ACU is $3.36, runner and IPv4 $0.54, and EBS $0.04.
Reserve $0.20 for database storage, I/O and API usage, $0.08 for secrets,
$0.25 for S3/logs, $1.50 for two limited Amplify builds and fixture traffic,
and $0.50 for transfer and cleanup. Modeled total **$6.47**. Reprice before
launch and proceed only if the complete forecast stays under $8. Cap build
time and requests and keep the preview private. Stop early on denied
prerequisites, unexpected traffic, drift, or a failed data or security check.

The owner names a primary and backup cleanup operator before any creation.
Record exact resources, tags, approved end time, and cleanup authority when
binding the plan. Reserve the final hour for teardown. Unpublish and remove
the approved preview, stop writes and access, confirm retained redacted
evidence, remove only the synthetic object versions and multipart uploads,
then remove the temporary bucket, writer/cluster, runner and volumes,
temporary secrets, roles and networking that were approved for teardown.
Verify resources and snapshots are gone and check residual charges after
billing catches up. Abort and escalate cleanup failure. Any approved
promotion or retention of the infrastructure is a separate owner decision.

## Preview and production gates

Use synthetic owner, editor and read-only users. Confirm role and origin
denials. Exercise create/edit/delete for Projects, Apps and content. Upload
a PNG and PDF, attach and reorder them, compare downloaded hashes and verify
private and draft access boundaries, then publish/unpublish and check for
stale public links. Repeat owner sign-in and downloads after the second
preview build against the same store. Verify native database migrations,
audit history, scoped S3 access and pinned versions. Rehearse one encrypted
native restore and rollback with measured recovery and reconcile database and
media manifests. Measure warm p95 ≤2s and three cold resumes within 30s or
the host timeout if lower. Check synthetic RPO ≤24h and RTO ≤60m.

The primary production proposal keeps current Amplify/DNS with one private
Stockholm Aurora writer via the optional Data API and one versioned S3
bucket. Keep native PostgreSQL for migration and backup. Existing Amplify
spend continues. The modeled incremental cost is **$14.55/month** at 75
ACU-hours, or **$55.15/month** if continuously active at 0.5 ACU. Include
observed media/storage, recovery and wake-up frequency before approving
recurring spend. See the [hosting analysis and rollback runbook](../standalone-postgresql.md#minimal-release-and-rollback).

Before release, confirm actual production source, admin accounts, media
keys and object versions under a separate inventory approval. If data exists,
freeze writes, retain the known-good deployment, authenticate a native backup,
restore to a separate target, apply the tracked schema and reconcile data and
media. Approve a clean bootstrap only if source absence is established. Bind
the DB driver, runtime secret, S3 bucket/prefix and role server-side with
public-source settings static. Approve merge and deployment with main
auto-build accounted for. Verify production Admin health before separately
authorizing the public-source fingerprint and cutover. On failure, freeze
writes, restore static settings and compatible deployment, and reconcile
post-checkpoint DB writes and media versions before reopening. Preserve
production and prior provider data throughout the observation period.

## Owner checklist

- Sign in to the approved preview as owner and confirm a read-only user cannot
  upload, edit, publish or delete.
- Create one Project and App. Upload a PNG and PDF, attach both, order them,
  save and reopen, then download and open the exact files.
- Edit summary and body, publish and confirm only approved content and files
  appear on the public detail routes. Save an App draft edit and verify the
  previous public version. Unpublish each record and confirm its exclusive
  public download stops.
- Remove an association, verify the asset remains in the Media Library, and
  confirm referenced assets cannot be replaced or deleted. Check the audit
  history and repeat the private retrieval after preview redeployment.
- Approve or reject hosted evidence and spend. Production configuration,
  inventory and migration or bootstrap, merge/deploy, and public cutover are
  separate decisions.
