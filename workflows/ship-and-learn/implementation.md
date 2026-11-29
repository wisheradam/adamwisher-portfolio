# Implementation

**WF-S01 · v1.0**

## Start

| Field | Working agreement |
| --- | --- |
| Objective | Deliver a focused, authorized candidate with reproducible verification. |
| Trigger | Approved task and measurable acceptance. |
| Scope | Repository changes and applicable isolated validation. |
| Inputs and prerequisites | Current AGENTS.md, authorized scope/branch, acceptance checklist, dependencies and known risks. |
| Responsible roles | Engineering implements; QA verifies; Release reviews boundaries. |
| Skills | Use [Next.js Engineering](../../.agents/skills/nextjs-engineer/SKILL.md), [Playwright QA](../../.agents/skills/playwright-qa/SKILL.md), [Security Auditor](../../.agents/skills/security-auditor/SKILL.md), [PostgreSQL Architecture](../../.agents/skills/postgresql-architect/SKILL.md) or [Release Engineering](../../.agents/skills/release-engineer/SKILL.md) as applicable. |
| Tools and access | Repository, authorized GitHub access, locked toolchain and isolated fixtures. |
| Traceability | RD-01, RD-15; T10, G11 and scope-specific Metric IDs. |

## Execute

1. Inspect latest refs, PRs, implementation and applicable guidance. Record baseline and preserve concurrent work.
2. Implement within scope. Run applicable checks through normal entry points, isolated where required. Record failures and recover within authorization.
3. Review scoped diff, commit and deliver via the appropriate Draft PR. Confirm exact candidate head and CI.

## Decide and hand off

- **Decision gate** — Candidate is ready for review when scoped changes and verification are traceable.
- **Expected output** — Focused commit, Draft PR, acceptance evidence and limitations.
- **Acceptance criteria** — Changes match scope; relevant checks are reproducible, and unresolved gates are visible.
- **Required evidence** — Baseline/final SHA, command and environment, results, issue/PR and run links.
- **Authorization boundary** — Draft delivery does not authorize merge, infrastructure mutations or deployment.
- **Failure or escalation** — Stop on unsafe conflicts or unauthorized dependencies; retain evidence and continue independent authorized work.
- **Related workflows** — [Acceptance criteria](../prototype/acceptance-criteria.md) · [Release readiness](../ship-and-learn/release-readiness.md)
