# Admin Console functional completeness

Scope is Draft PR #24 at `a62eec96671cc20a6ceb7a070b095a6c4db86d2c` plus this stacked change. The matrix covers repository behavior with synthetic data. Hosted PostgreSQL and S3 operation and authenticated production operation require separate acceptance.

| Area | Baseline status | Actions, relationships and boundaries | Evidence |
| --- | --- | --- | --- |
| Overview and Content | Defective | Overview counted App working status instead of current publications. Content had a placeholder. Overview now counts App snapshots and Content links to the existing editorial modules. Source-controlled case studies remain in Git. | Admin Playwright navigation; overview and snapshot code review |
| Projects | Defective | List/search, create/edit, private preview, publish, withdrawal via Draft, Archive, and attachments are implemented. Super Admin edits live records and controls publication. Editor edits Drafts, so the UI now hides the rejected live Edit action. Delete now calls the existing audited soft-delete endpoint. No separate approved snapshot for Projects. | Admin, Project folders and attachment suites |
| Apps & Tools | Defective | Draft/edit/preview, publish, unpublish/archive and republish use App snapshots. Ordered Media Library attachments follow the published snapshot. Delete now calls the existing audited soft-delete endpoint and removes the publication. | Admin, publishing and attachment Playwright; publication runtime |
| Experience | Implemented | Search and edit working rows, publish and withdraw snapshots. Optional company logo references media. Public factual readers require matching source fingerprint. | Publishing Playwright; knowledge import and publication runtimes |
| Education | Implemented | Search and edit working rows, publish and withdraw snapshots. Optional institution media; preserve source date precision and static fallback before cutover. | Learning and publishing Playwright; knowledge import |
| Certifications | Implemented | Search and edit working rows, publish and withdraw snapshots; credential URL and optional certificate media. | Learning and publishing Playwright; knowledge import |
| Releases | Implemented | Search and edit working rows, publish and withdraw snapshots. Optional Project, App and media relations; public reads check parent eligibility. | Publishing Playwright and publication runtime |
| Timeline | Implemented | Search and edit working rows, publish and withdraw snapshots. Optional Release, Project, App and media relations; public reads check parent eligibility. | Publishing Playwright and publication runtime |
| Media | Implemented | List/search, upload, private download, metadata update, replacement and deletion. Reference checks protect working and published assets. S3 mode uses versioned objects; preview delivery supports approved types and up to 4 MiB. | Admin and attachment Playwright; media storage and Admin data integration |
| SEO | Implemented | Edit/search/delete per-path metadata with optional media. Public metadata and sitemap still depend on managed source and eligible routes; overrides do not grant publication. | SEO Playwright and HTTP integration |
| Redirects and Feature Flags | Implemented | Super Admin manages audited rules and flags. Runtime is gated by source configuration and redirects require their explicit switch; protected paths remain excluded. | Admin Playwright, SEO and security integration |
| Settings | Implemented for account settings | Authenticated users can change their own password. Session revocation and audit are handled in the transaction. | Admin security integration |
| Knowledge / Ask Adam | Partial | Import and reconcile supported factual records, then edit those via Experience, Education or Certifications. Public selection is source-fingerprint-gated. Ask Adam Admin navigation still leads to a reserved page; there is no dedicated corpus editor. | Knowledge integration, learning lifecycle and public flag coverage |
| Users | Implemented | Super Admin creates users, changes roles and active state; session revocation follows privilege changes and the last active Super Admin is protected. Invitation and forced password setup have no approved workflow. | Admin security integration and Admin Playwright |
| Audit Log | Implemented | Super Admin reads recent events; editors and readers are denied. Existing write paths record content and publication mutations. The audit stream is not a revision repository. | Admin security integration and publication runtime |
| Messages | Missing | Reserved navigation and no approved inbox workflow. Public Contact is separate. | Admin route and module registry inspection |
| Prior revision restoration | Implemented for six snapshot-backed modules | Browse retained publication timestamps, restore as Draft with a concurrency check, and keep the approved public snapshot unchanged. Historical references prevent Media Library deletion or replacement. | Publishing Playwright; migration and media suites |
| Admin MFA | Implemented with staged role enforcement | Admin TOTP enrollment, recovery with a saved code and password, session revocation on enrollment or recovery, replay prevention, and audited MFA events. Role policy is runtime configuration. AWS operator MFA is separate. | MFA Playwright and Admin security integration |

## Publication and access

Super Admin can publish, withdraw, archive and soft-delete. Editors can write working records and use authorized previews; read-only users cannot mutate or open draft previews. The six snapshot modules preserve the last approved public version while working edits continue. Unpublish removes the snapshot and retains the working row. SEO and flag/redirect settings use their own runtime switches. Legacy Projects retain the approved live-row model and their protected catalog has a separate access boundary. Publishing attachments requires an eligible public publication and matching source configuration.

Dedicated preview pages cover Projects and Apps. The other snapshot managers expose working fields and publication actions; a rendered private preview for each public surface requires an agreed display and access contract. Runtime test evidence must be read at the exact stacked commit.

## Owner decisions

- Choose production MFA rollout roles and approve secret custody and recovery procedures.
- Decide whether to add historical content comparison, draft versioning, or a retention and pruning policy for published history.
- Decide whether to add a Knowledge editor, render private previews for the other snapshot modules, or build a Messages inbox. These require scope and acceptance criteria. Project snapshot parity and editing source-controlled case studies also change the current editorial contract.

## MFA and revision operations

Deploy migrations 007 and 008 before the application. Set a random 32-byte hexadecimal
`ADMIN_MFA_KEY` through the runtime secret channel and retain it separately from the
encrypted database backup. Never commit it or log an enrollment URI, seed or code.
Existing password sign-in remains available for unenrolled roles while
`ADMIN_MFA_REQUIRED_ROLES` is empty. Users can select authenticator setup at sign-in.
Verify enrollment and recovery for the intended users before setting a comma-separated
list of required roles such as `SUPER_ADMIN,EDITOR`. Required users and already enrolled
users cannot use password-only sessions. First enrollment relies on the password, so
do the staged enrollment with verified users before broadening access.

Store recovery codes offline. Signing in with a recovery code and the password
requires verification of a replacement authenticator. Completion invalidates every old
code and session. If the authenticator and all codes are unavailable, use an already
enrolled Super Admin for account deactivation and a separately verified replacement
account. Complete loss of administrative access or of the MFA key requires a separately
approved incident recovery procedure. There is no application MFA bypass.

Revision history retains the publication present at upgrade and subsequent explicit
publications. It does not reconstruct overwritten history or save intervening drafts.
Editors and Super Admins can restore a retained publication to the active working row
as Draft. This can replace a working draft. Publication requires a separate Super Admin
action. Soft deletion retains history, while the editor requires an active record to
restore it. Media remains subject to current public eligibility. Do not prune assets or
object versions referenced by history when reconciling backups and storage.
