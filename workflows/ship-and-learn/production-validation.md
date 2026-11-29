# Production validation

**WF-S03 · v1.0**

## Start

| Field | Working agreement |
| --- | --- |
| Objective | Determine whether an authorized deployment behaves as expected in production. |
| Trigger | Deployment or rollback has an observed job or release event. |
| Scope | Read-only smoke and authorized live acceptance for the affected slice. |
| Inputs and prerequisites | Approved release, expected SHA, smoke and rollback plan, known baseline and operational access. |
| Responsible roles | Release and Operations verify; QA/Security attest relevant checks; owner approves rollback actions. |
| Skills | Use [Release Engineering](../../.agents/skills/release-engineer/SKILL.md) and [Security Auditor](../../.agents/skills/security-auditor/SKILL.md) as applicable; consult official AWS Amplify Hosting guidance. |
| Tools and access | GitHub, approved Amplify job/branch access, public HTTP and authorized bounded runtime diagnostics. [Amplify GetJob](https://docs.aws.amazon.com/amplify/latest/APIReference/API_GetJob.html). |
| Traceability | RD-05, RD-11, RD-13, RD-15; T01, R03, R04, K02, applicable G02–G05/G09/G12. |

## Execute

1. Confirm account, application, region, branch, job status and deployed SHA. Reconcile expected code and configuration scope.
2. Smoke public routes and affected features; check relevant operational metrics, runtime errors, access, drafts, publication and negative conditions where authorized.
3. Record independent production checks and each missing item. Compare results with rollback triggers and hand off to impact measurement.

## Decide and hand off

- **Decision gate** — Mark production verified only when deployed revision and all applicable checks are evidenced.
- **Expected output** — Release record with expected/deployed SHA, deployment result, smoke/integration evidence, errors and rollback disposition.
- **Acceptance criteria** — Deployment status, functionality and metric outcomes are separately reported.
- **Required evidence** — Read-only service metadata, timestamped checks and redacted runtime evidence without credentials or private content.
- **Authorization boundary** — Mutating production tests, email, configuration changes and rollback require appropriate authorization.
- **Failure or escalation** — If SHA differs, service fails or evidence is blocked, flag accordingly and escalate to the release owner; refrain from declaring production verified.
- **Related workflows** — [Release readiness](../ship-and-learn/release-readiness.md) · [Impact measurement](../ship-and-learn/impact-measurement.md)
