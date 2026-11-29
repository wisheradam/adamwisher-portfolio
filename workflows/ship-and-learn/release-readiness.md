# Release readiness

**WF-S02 · v1.0**

## Start

| Field | Working agreement |
| --- | --- |
| Objective | Decide whether a specific candidate satisfies the applicable release gates. |
| Trigger | An implementation candidate is proposed for release. |
| Scope | Exact release slice, stack, operations, approvals and rollback decision. |
| Inputs and prerequisites | Candidate SHA, dependencies, integration evidence, risk register and applicable [release gates](../../METRICS.md#release-quality-gates). |
| Responsible roles | Release leads; QA, Security and Data attest; owner authorizes actions. |
| Skills | Use [Release Engineering](../../.agents/skills/release-engineer/SKILL.md), [Security Auditor](../../.agents/skills/security-auditor/SKILL.md) and [PostgreSQL Architecture](../../.agents/skills/postgresql-architect/SKILL.md) as applicable. For delivery service behavior use official AWS Amplify guidance. |
| Tools and access | GitHub checks and current candidate, read-only approved AWS environment and release evidence access. |
| Traceability | RD-02, RD-03, RD-04, RD-05, RD-13, RD-15; T10, G01–G12. |

## Execute

1. Verify exact-head CI, run/merge-ref association as applicable, required integration/security and publication acceptance. Review changed refs and prerequisite ordering.
2. Check actual deployment triggers and scope. Where applicable review independent encrypted backup, verified restoration, source reconciliation and data/media-safe rollback. Record triggers, decision owner and what each rollback restores.
3. Record each G01–G12 applicability and result. Confirm separate owner approvals for merge and deployment, including merge-triggered Auto Build. Obtain separate approval for infrastructure, data or public cutover actions.

## Decide and hand off

- **Decision gate** — Applicable gates must pass and explicit authorizations must match the exact candidate and rollout.
- **Expected output** — Readiness checklist with SHA, gate evidence, dependencies, rollback plan, approved actions and pending decisions.
- **Acceptance criteria** — No required evidence missing; approved operational boundaries and ownership are explicit.
- **Required evidence** — Candidate CI and integration links, redacted recovery evidence, live trigger observation and approval record.
- **Authorization boundary** — Readiness is a decision point. Follow current AGENTS.md for production authority.
- **Failure or escalation** — Block failed or unevidenced mandatory gates. Route to accountable owner for recovery or scope reduction and recheck.
- **Related workflows** — [Implementation](../ship-and-learn/implementation.md) · [Production validation](../ship-and-learn/production-validation.md)
