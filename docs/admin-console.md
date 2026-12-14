# Admin Console — Stage 1 data layer

The Admin Console is a draft at `/admin` on `feature/admin-console`. PR #8 for the foundation was merged independently before this Stage 1 update; this follow-up must stay Draft. **Do not merge or deploy Stage 1 yet.** Stage 1 replaces the filesystem SQLite runtime with PostgreSQL-compatible persistence. It does not provision or modify AWS resources. Stages 2 and 3 remain necessary before production: multi-user identity/RBAC and migration of the six source-controlled case studies.

## Database choice

Aurora PostgreSQL with RDS Data API is the target for preview and future production. The CMS has related Projects, Products and Audit Events, unique slugs, transactional writes, status constraints, and evolving queries. PostgreSQL keeps those rules in the database. Data API sends queries over the AWS SDK's HTTPS transport, so Amplify server instances do not maintain pools of PostgreSQL connections. IAM permissions and a Secrets Manager secret reference remain server-side. The repository already uses AWS SDK clients for Contact. This choice requires an Aurora PostgreSQL cluster with Data API enabled; none is created by this branch. A read-only inspection of the connected AWS account found the existing `adamwisher-site` Amplify `WEB_COMPUTE` app in `eu-north-1` and no RDS clusters in that region. Other regions and accounts were not inventoried. Aurora is a new managed resource and its cost, network placement, secret, backup settings, and IAM scope need a separate infrastructure review before preview or production deployment.

For local development and isolated integration tests, PGlite runs the same PostgreSQL schema from a durable, ignored local directory. It is **not** the production backend. No database is accessed at Next.js build time. Page and API queries run on the Node.js server. Migrations run only through `npm run admin:migrate`, never automatically during a request or build. Apply the migration separately in each environment before running the app. The SQL in `lib/admin/migrations/001_init.sql` is idempotent; the command records its version in `admin_schema_migrations`. Review new migration files before executing them. Run it once per environment through the deployment process with a single migration runner; do not run competing migration jobs.

## Environments and local setup

Run `npm ci`. Copy the variable **names** in `.env.example` into `.env.local` and supply a random 32+ character `ADMIN_SESSION_SECRET` and a unique scrypt `ADMIN_PASSWORD_HASH=scrypt:<salt>:<128-hex-character-hash>` (Node `crypto.scryptSync(password,salt,64).toString('hex')`). Never commit actual values. Set `ADMIN_DATABASE_DRIVER=pglite`, optionally `ADMIN_DB_PATH` (default `.data/admin-pg`). Run `npm run admin:migrate`, then `npm run dev`; open `http://localhost:3000/admin/login`. The old `.data/admin.sqlite` is retained locally but no longer read by the application. To preserve its records, after migrating run `npm run admin:import-sqlite -- .data/admin.sqlite`. This one-time, local-only import uses Python’s read-only SQLite access and inserts Projects, Products and Audit Events without overwriting destination IDs; rerunning it is safe. Back up both stores and compare counts before removing the old file. The import does not connect to Aurora.

For test, use a separate temporary `ADMIN_DB_PATH`, then migrate and run `npm run test:admin-data` after `npm run build`. The test creates its own database and credentials, exercises the real HTTP APIs, restarts the app, checks persistence and audit events, and deletes its temporary data.

For preview/staging and future production, set `ADMIN_DATABASE_DRIVER=aurora-data-api`, `ADMIN_DB_RESOURCE_ARN`, `ADMIN_DB_SECRET_ARN`, `ADMIN_DB_NAME`, and `AWS_REGION` as server-side runtime variables. These ARNs are references, not secret values. The runtime IAM principal requires only the necessary `rds-data:ExecuteStatement`, `rds-data:BeginTransaction`, `rds-data:CommitTransaction`, `rds-data:RollbackTransaction` for the intended cluster and `secretsmanager:GetSecretValue` for its secret. The separate migration runner also needs DDL permissions. Keep credentials and ARNs out of browser bundles. Configure the four environments with separate data and secrets; never point preview at production data. A preview infrastructure environment has not been created or tested here.

## Schema, lifecycle and recovery

`projects` and `products` have UUID text IDs, unique slugs, status and visibility checks, timestamps and soft deletion. `audit_events` has immutable event IDs, actor, action, entity reference, before/after state and timestamp. Changes and audit writes share a transaction. Indexes cover published listings, search-related listings and recent audit reads. No cascading foreign keys delete portfolio content; audit entity references remain after soft deletion. The single admin credential is still environment based: Stage 2 will add user records and server-enforced roles. Draft projects remain private; only `PUBLISHED` + `PUBLIC` records appear on public managed routes. Preview requires an admin session and is noindexed. Existing six static case studies remain source-controlled and keep their routes.

For Aurora, enable automated backups with retention appropriate to the site's recovery objective (proposed 7–14 days), deletion protection and a manual snapshot before schema changes. Record the snapshot identifier and migration version. To recover, restore to a **new** cluster, validate counts and sample records, point a nonproduction environment at the restored cluster, then perform a controlled configuration switch. Never assume a down migration can undo published content or audit writes. Roll back application code separately; forward-fix schema changes where data was written under a newer version. PGlite local backups are a copy of the stopped data directory.

## Remaining limitations

Stage 1 has not connected to a live Aurora cluster, verified actual Amplify IAM/Data API permissions, or tested backup restoration. Existing SQLite preview records require the explicit local import command; a live Aurora import has not been exercised. The Admin still has one SUPER_ADMIN credential without revocable sessions or login rate limiting. Other navigation modules are placeholders; existing case studies have not been migrated. No media upload, contact inbox, or Ask Adam management is included. Keep the Stage 1 follow-up PR in Draft until these stages and browser validation pass.

## Stage 4 quality gate

Run `npm ci`, `npm run lint`, `npm run typecheck`, `npm run build`, and `npm run test:admin-data`. The integration test creates a unique temporary PGlite directory and random local-only credentials. It runs migrations twice, imports a temporary SQLite fixture twice, tests API CRUD and publishing, restarts the Next.js server, and verifies rollback when an audit constraint rejects a write. It deletes its temporary data after completion. No production data or email delivery is used.

For browser tests, install the locked Playwright version with `npm ci`, then run `npx playwright install --with-deps chromium`. Configure a separate test PGlite directory with `ADMIN_DATABASE_DRIVER=pglite`, `ADMIN_DB_PATH`, `ADMIN_SESSION_SECRET`, `ADMIN_PASSWORD_HASH`, and `ADMIN_TEST_PASSWORD` (the password corresponding to that hash); run `npm run admin:migrate`, `npm run build`, then `npm run test:e2e`. Do not use production credentials. The Contact E2E test intercepts its delivery request. The existing public suite has 12 tests; the Admin suite covers login/session protection, project and product flows, publishing, validation, responsive widths, and automated axe checks. Automated scans are only part of accessibility review.

GitHub Actions uses the existing Portfolio CI workflow on pull requests. It runs install, lint, type-check, build, Admin integration, installs the Playwright Chromium revision pinned by `package-lock.json` with its supported OS dependencies, migrates an isolated test database, and runs all browser tests. Failed browser evidence is uploaded as an artifact. The feature branch is not an Amplify production branch; the `main` branch has automatic production builds, so do not merge this Draft PR to test CI.

In this workspace, Playwright's CDN download returned a truncated/invalid archive through the network proxy. The Debian Chromium 156 binary exists, but its launch fails because the execution sandbox denies Chromium's process singleton socket (`Operation not permitted`). The browser suite therefore has **not** passed locally. GitHub Actions run #68 executed the pinned Chromium and passed all 22 then-existing browser tests. The subsequent pagination and signed-expiry coverage must pass CI before its count is updated. RBAC remains unimplemented, so role-specific E2E is blocked. Aurora Data API runtime and backup/restore validation remain **BLOCKED — live Aurora environment unavailable**; no RDS cluster was found in the connected account's eu-north-1 region.

## Stage 5 security and Apps publishing draft

Apply `npm run admin:migrate` to a nonproduction database and explicitly run `npm run admin:bootstrap` with `ADMIN_BOOTSTRAP_EMAIL` and a scrypt `ADMIN_PASSWORD_HASH` to create the first account only when no users exist. This command does not convert old HMAC sessions or infer an email; old sessions stop working after deployment, and the existing credential hash is reused only for the explicit bootstrap. Never run it against production until the database, migration, and rollback plan have been reviewed. The new password login uses email plus password, stores only a hash, and issues an opaque random token whose hash is held in `admin_sessions`. Logout, account changes, and deactivation revoke sessions. Sessions expire after eight hours. The login limit is stored in the shared database per normalized email: up to five attempts in a 15-minute window, then a 15-minute temporary block. Unknown accounts return the same credential error. User creation, role changes, deactivation and security events are audited without passwords or tokens.

Permissions live in `lib/admin/permissions.ts`. Super Admin controls users, publishing, deletion, audit and settings; Editor can view, create, edit drafts and preview; Read Only can view content but cannot preview drafts or mutate. Server routes enforce permissions. Users are added by a Super Admin with a temporary password through `/admin/users`; distribute that password securely. A self-service password change and invitation delivery flow remain future hardening work. The last active Super Admin cannot be deactivated or demoted.

Apps use the existing `products` table with an added `PUBLISHED` state and `published_at`. Existing `RELEASED` records remain private by default; no preexisting product is automatically published. Only `PUBLISHED` plus `PUBLIC` and nondeleted records appear at `/apps` and `/apps/{slug}`. Authorized previews live under `/admin/preview/apps/{id}`. Publication and unpublication are explicit Admin operations and are audited. This branch has no production migration or deployment.

## Stage 5 review branch and module architecture

Stage 5 is isolated on `feature/admin-console-stage-5` in Draft PR #10. PR #9 was merged independently before this branch was cut from `main`. No Stage 5 migration was run against production and no production deployment is authorized by this branch. The current code adds `004_modules.sql` to the explicit migration sequence; run it only against an isolated local/test database. Rerunning the migration command on that database is safe. The migration has separate relational tables for media, experience, education, certifications, releases, timeline events, SEO metadata, redirects and feature flags. Related records use foreign keys. Editorial records have Draft/Review/Published/Archived status, visibility, `published_at`, soft deletion and transactional audit writes. Release records require a Project or App relationship. SEO paths and internal redirect paths are validated, including loop detection. Only Super Admin can change flags or redirects; editors can manage draft content, and publishing requires Super Admin. Read Only can view records.

The shared UI under `/admin/{experience,education,certifications,releases,timeline,seo,redirects,feature-flags}` uses server-validated API routes at `/api/admin/modules/{module}` and `/api/admin/modules/{module}/{id}`. It has search, pagination, field forms, error states, confirmation on publication/deletion, and audit events. The data model is prepared for public integration, but the existing static Experience/Education/SEO pages have deliberately not been overwritten. This prevents partial or duplicated factual migration. **The new Experience, Education, Certifications, Releases and Timeline records are not yet rendered on public pages.** **SEO overrides, redirect rules and feature flags are stored and audited but are not yet applied by the public runtime.** Those modules are administrative configuration only in this branch, and must be treated as partial until public integration and end-to-end tests are completed. Existing static content and URLs remain the source of truth. No fabricated records or releases are seeded.

The local Media Library at `/admin/media` uses `ADMIN_MEDIA_PATH` (default `.data/admin-media`), outside Git. It accepts PNG, JPEG, WebP and PDF up to 10 MB, validates extension, MIME and file signatures, assigns random storage keys, serves files only to authenticated Admin users with `nosniff`, private cache controls and a sandbox CSP, and audits upload, replacement, metadata editing and deletion. Its detail endpoint reports active usage; deletion of any referenced asset is refused. Soft-deleted media files remain on disk for recovery. SVG is rejected. The local filesystem is suitable for a durable workstation/test directory, **not** the ephemeral Amplify server runtime. In `aurora-data-api` mode media operations return 503 until an object storage adapter and bucket are reviewed and configured. Production storage, backup and serving are therefore blocked. Do not point `ADMIN_MEDIA_PATH` at production's transient filesystem. No bucket or new paid resource was created.

Users can now change their own password under `/admin/settings`; the server verifies the current scrypt hash, stores a new salted hash, revokes all account sessions in the same transaction and writes an audit event without credentials. The user signs in again. Super Admins still create accounts with a temporary password and must communicate it through a secure channel. Account invitations and forced first-login change are not implemented. Login limits remain per normalized email in the shared database.

### Stage 5 local review

Use Node 20 and `npm ci`. Configure a **separate local** PGlite path, random `ADMIN_SESSION_SECRET`, explicit `ADMIN_BOOTSTRAP_EMAIL`, and a matching `ADMIN_PASSWORD_HASH` scrypt hash in `.env.local`; keep their actual values out of Git and PR descriptions. Run `npm run admin:migrate`, `npm run admin:bootstrap`, then `npm run dev`. Open `http://localhost:3000/admin/login` and sign in with the bootstrap email and matching password. Use only local test data. After a user changes a password, the bootstrap command will not reset it. To start fresh, back up and replace the isolated test database explicitly. Set `ADMIN_MEDIA_PATH` to a persistent ignored directory for local uploads. No live Aurora environment is available for this branch, so the preview is local only.

Run `npm run typecheck`, `npm run lint`, `npm run build`, `npm run test:admin-data`, and `npm run test:admin-security`. The security suite now exercises CRUD for all eight structured modules, role boundaries, publication rules, redirect loops, canonical checks, media MIME denial, local upload and private access, reference protection, and password change/revocation. GitHub Actions also runs the real Playwright Chromium browser suite against an isolated PGlite store. The review screenshot test writes desktop Experience (1440 px) and mobile Media (390 px) captures to the `admin-review-screenshots` CI artifact. The same workspace browser limitation noted in Stage 4 remains; only CI execution can establish a browser PASS here. Automated axe checks and responsive flows do not establish full WCAG compliance or physical iPhone/Safari validation.

### Remaining release blockers

- Public integration, factual migration and publish rendering for Experience/Education/Certifications/Releases/Timeline are unfinished. Existing website pages remain static.
- SEO overrides, redirect manager rules and feature flags are not connected to public request handling. An Enabled row has no runtime effect yet.
- Media has no durable production object storage adapter; Aurora mode rejects it. The local adapter is for review only.
- The Aurora Data API runtime and live Aurora backup/restore remain **BLOCKED — live Aurora environment unavailable**. No suitable RDS cluster was found in the connected account's eu-north-1 region; other accounts/regions were not inventoried.
- Preview deployment is not configured. Stage 5 should remain a Draft PR; merging it would trigger Amplify production deployment from `main` and is not permitted for this review.

## Stage 5.1 incremental cutover

`PUBLIC_CONTENT_SOURCE=static` is the default. It preserves current public behavior and avoids public database reads. In an isolated review environment, set `PUBLIC_CONTENT_SOURCE=database` only after running migrations. The server then evaluates `show_apps` and `enable_ask_adam` flags from `feature_flags`; missing rows preserve the existing behavior. A configured database failure is surfaced rather than silently ignored. The Apps index returns 404 when disabled; the Ask Adam API returns 503 when disabled. Flags are not authorization controls. Other flags, factual content cutover, SEO overrides, redirects and production object storage remain incomplete. Never set this variable in production as a shortcut around migration and reconciliation.

## Stage 5.2 knowledge import checkpoint

The current public factual sources are `data/knowledge/experience.ts` (9 records), `education.ts` (2 records), and `certifications.ts` (48 course/training records). Public Education currently renders these files directly; About is narrative JSX. Case studies and page metadata remain source controlled. No public cutover is enabled by this importer.

For an **isolated PGlite review database only**, migrate and bootstrap an Admin user, then run `npm run admin:import-knowledge`. The command uses stable UUIDs derived from source IDs, inserts only missing rows, preserves source month precision (`YYYY-MM`), sets published/public for source records marked public, preserves ordering, and prints counts and field differences. Rerunning it does not overwrite Admin edits. It exits nonzero on a reconciliation difference; inspect it before any cutover. `npm run test:admin-knowledge` creates and destroys its own test database, verifies counts 9/2/48, idempotency, month precision, and preservation of an edited row. The imported tables are **not yet authoritative for public rendering**. Do not run this script against production or treat zero differences as a complete public cutover. Mapping of richer curriculum details, source evidence and static asset references remains unresolved.

## Stage 5.2 public rendering checkpoint

The importer prints a source-ID fingerprint after reconciliation. In an isolated review environment only, set `PUBLIC_KNOWLEDGE_CUTOVER_SHA` to that fingerprint after verifying zero differences. Without a matching fingerprint, Education retains its static records and About keeps its current narrative. With it, Education and Courses render only `PUBLISHED` + `PUBLIC` database records in stored order; About adds a managed Experience section with the same visibility filter. The established curriculum disclosures still use the static detail source for the two known education IDs. Missing or unavailable database rows after cutover fail visibly rather than silently falling back. The test starts a real Next server, verifies an Admin-edited title appears, and checks that a Draft institution is absent.

Published releases linked to a public App are available at `/apps/{slug}/changelog` only when `PUBLIC_CONTENT_SOURCE=database`; a public App shows a release-history link only when at least one published public release exists. `/history` requires the enabled `show_history` flag and at least one published public timeline event. Empty or private routes return 404. Existing public pages remain unchanged while cutover variables are unset. These routes are covered by real HTTP integration checks. SEO overrides and redirect execution remain unfinished; do not describe Stage 5.2 as complete.

## Stage 5.2 SEO and redirect review runtime

With `PUBLIC_CONTENT_SOURCE=database`, route-specific SEO overrides now apply to About, Education, and published App detail metadata. Existing defaults remain when no override exists. The canonical URL is constrained to the matching AdamWisher.com path by Admin validation; robots index/follow flags and Open Graph title/description are applied by Next.js metadata. Broader static case-study and home route metadata, plus Open Graph media, remain to be integrated.

The redirect runtime requires both `PUBLIC_CONTENT_SOURCE=database` and `PUBLIC_REDIRECTS_ENABLED=1`. Edge middleware calls an internal Node route to read enabled rules and returns 301/302. It excludes Admin, API, Projects authentication and Next assets from matching; the manager rejects loops, self redirects, unsafe schemes and protected destinations. Missing rules continue normally. If the lookup fails, the original request continues rather than redirecting to an unverified target. This adds one internal lookup per public request when enabled, so performance and production infrastructure need review before enabling. Keep the switch unset in production. Integration and browser tests assert real status and Location headers, not just stored rows.

### Checkpoint 1 classification follow-up
The source inventory contains 44 courses and four training programs, not 48 professional certifications. Import now stores these classifications in the existing credential_type field. Public learning rows show the type and descriptions, support HTTPS credential links, and preserve stored ordering rather than sorting again by date. No new tables were introduced. Reconciliation now compares every row regardless of its last editor and checks order and publication state. Source evidence lacks public locators for 50 records (all 48 learning records and two others); the importer reports these explicitly as unresolved source limitations. It never fabricates URLs or replaces Admin edits. Existing imported generic classifications are reported as differences rather than silently overwritten. Reviewers must resolve those differences explicitly before cutover. Checkpoint 1 remains partial until browser/mobile and certification-fixture acceptance checks pass.


Checkpoint 1 browser acceptance uses synthetic API fixtures only in the isolated CI database. Two Chromium viewport tests (390 and 320) check public classification, descriptions, order, missing media/evidence links, HTTPS credential links, draft exclusion and overflow under light/dark system preferences. A separate server checks absent/mismatched cutover with an unavailable database path. CI imports factual fixtures and enables only the matching source fingerprint. These additions require exact-commit CI validation before PASS.


### Publication isolation foundation (not activated)
Migration 005_publication_snapshots adds a separate payload/revision table keyed by stable entity type and ID for the six supported modules. It copies only existing PUBLISHED, nondeleted rows without mutating working records, references, or audit history. Historical approval cannot be reconstructed: the precise current legacy row is retained, not an invented earlier revision. The backfill checks the migration ledger because this runner replays SQL; subsequent reruns cannot resurrect removed snapshots. `node scripts/test-admin-publication.mjs` validates five legacy/isolation/rerun assertions in isolated PGlite. Runtime writers and public readers are not switched yet; the shared mutable publication defect remains until atomic snapshot promotion/unpublish, UI actions, RBAC and browser lifecycle coverage are integrated. Do not enable production cutover.

### Stage 5.2 publication runtime (review only)

Migration `005_publication_snapshots` is now consumed by all six managed modules.
Working rows retain their IDs, relationships, provenance and editable data. The
migration snapshots the current legacy PUBLISHED row; historical approval cannot
be reconstructed, so no older approved version is invented. Migration reruns do
not recreate removed snapshots. No production migration is authorized.

`publication.ts` promotes validated working data with a snapshot upsert inside
its working-row transaction. The same transaction writes the audit event; any
failure rolls back all three. Explicit `status=PUBLISHED` promotes data;
`status=ARCHIVED` removes only the public snapshot and retains the working row.
DRAFT/REVIEW saves preserve an existing snapshot. Republishing promotes the
current persisted working version when using the row action. Form submission
never implicitly republishes an already published App or structured record.
Soft deletion also removes the snapshot atomically. Repeated unpublish is safe;
repeated publish creates another explicit snapshot revision. Audit actions are
DRAFT_SAVED, PUBLISHED, PUBLICATION_UPDATED, UNPUBLISHED, REPUBLISHED and
UNPUBLISH_UNCHANGED. Legacy unpublish history is retained in the audit log.

Admin badges compare persisted content with its public snapshot and show
Unpublished, Published, or Published with unpublished changes. Row actions use
persisted data, not unsaved form edits. UI writes include the last updated_at;
the repository checks it under row lock and rejects stale edits with 409. Legacy
partial API writes without a token retain their previous compatibility policy.
SUPER_ADMIN can edit, publish and unpublish; EDITOR can save working changes but
cannot promote/remove snapshots; READ_ONLY cannot mutate. Server handlers enforce
permissions regardless of button visibility. At the original six-module checkpoint, Projects retained their live-row workflow. Stage 5 replaces that workflow for managed Projects.

Experience, Education and Certifications retain fingerprint-gated static fallback.
Apps, App metadata, changelogs and History consume snapshots. Releases/Timeline
exclude entries whose referenced App, Release or Project is not public. Snapshot
media references prevent deletion even after working references change. Public
routes already use dynamic request rendering: no new cross-request snapshot cache
or external invalidation service is introduced. The next request after a committed
write sees its public state; there is no cache-invalidation write that can fail
separately. An already open document needs navigation/refresh to show the change.
There are no public JSON content endpoints for these six modules. Admin APIs and
working previews remain authenticated; metadata uses the published App snapshot.

Newly imported factual records receive their initial snapshot transactionally.
Import reruns never resnapshot an existing Admin-edited or unpublished row. The
44 Courses and four Training programs remain unchanged. Synthetic credentials
exist only in disposable test databases and browser fixtures, with cleanup.

Validation commands: `node scripts/test-admin-publication.mjs` (migration),
`node scripts/test-publication-runtime.mjs` (snapshot isolation/rollback),
`npm run test:admin-data`, `npm run test:admin-knowledge`,
`npm run test:admin-security`, `npm run lint`, `npm run typecheck`,
`npm run build`, and `npm run test:e2e`.
`node scripts/prepare-publishing-review.mjs` creates an isolated local database
and a private temporary shell environment for repeatable browser runs; never use
production credentials or an existing database path. The browser lifecycle suite
creates and edits through Admin, checks anonymous public HTML and rendered pages,
refreshes Drafts, publishes v2, unpublishes, republishes, checks the Audit UI and
removes fixtures. Certification lifecycle screenshots cover 390/320px light/dark.
Browser acceptance and exact-commit CI must be verified before either checkpoint
is marked PASS. Local Chromium launch is restricted in the execution container;
GitHub CI provides the real Chromium run. Live Aurora validation remains Stage 5.3.

Runtime fault coverage now uses real PostgreSQL CHECK failures in snapshot and
audit writes, including a failed Unpublish after snapshot deletion. All six
modules must retain their prior snapshot and working state after rollback.
The role browser test verifies Editor Draft saves, denied publish/unpublish
requests, Read Only controls/API denial, and session revocation while editing.
The certification lifecycle also opens a static-cutover server while the managed
v2 Draft exists, confirming static content remains authoritative.

### Stage 5.2 Checkpoint 3 — SEO runtime

The public route eligibility resolver now supplies canonical/social metadata,
robots and sitemap discovery for source-controlled pages and eligible managed
Apps, Releases, History and legacy Projects. Published snapshots remain the source
for snapshot-backed content; Draft edits do not change public metadata or images.
The existing SEO form now starts with index/follow controls matching their saved
defaults. See [SEO policy, cache behavior and acceptance](seo.md) for the actual
route matrix, generated PNG implementation, cutover rules and test commands.
No production migration, data change or Auto Build change is part of this work.


## Admin Console 1.0 — Project Draft and Published stages

Migration 009 takes the current non-deleted legacy Published Project, retaining
its ID, slug, metadata and attachment references in the approved snapshot and
first history entry. Existing Draft, Review, Archived and deleted Projects do
not gain a publication. Apply the migration before the new application.
The original six source-controlled case-study routes and the separate protected
Projects catalog keep their URLs and access rules.

Editors and Super Admins can save working drafts, preview saved changes and
restore a retained publication as Draft. Only Super Admins can Publish,
Unpublish or soft-delete. Publish uses the saved record. Save Draft and restore
leave the current public body, SEO, attachment ordering and related record
eligibility unchanged. Unpublish removes the snapshot, retains the draft and
history, and hides that Project and any Release or Timeline entry requiring it.
Retained attachment references prevent physical asset replacement or removal.
Existing clients that sent Draft to withdraw a Project must send Archived.
Remaining runtime acceptance and any production migration require separate approval.
