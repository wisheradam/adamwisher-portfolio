# Backlog refinement

**WF-P04 · v1.0**

## Start

| Field | Working agreement |
| --- | --- |
| Objective | Make approved opportunities ready for bounded execution. |
| Trigger | Approved scope or a mandatory fix with known acceptance needs. |
| Scope | Existing tracking, task decomposition, dependencies and handoff. |
| Inputs and prerequisites | Approved opportunity and authority, acceptance evidence, current issue/PR search. |
| Responsible roles | Product and Engineering refine; QA reviews acceptance; Release reviews dependencies. |
| Skills | Use domain Skills and [Release Engineering](../../.agents/skills/release-engineer/SKILL.md) for stack and delivery constraints. |
| Tools and access | GitHub issue/PR read access; write only as authorized. |
| Traceability | RD-15, RD-01; T10, U01, M11. |

## Execute

1. Find existing tracking and reuse the appropriate issue or PR. Preserve independent changes and stack ordering.
2. Write objective, exclusions, dependencies, expected outcome, Metric IDs, acceptance, evidence plan and authorized actions. Estimate only where supportable.
3. Review work size and testability. Split independent changes and assign owner, risk, next step and unblock conditions.

## Decide and hand off

- **Decision gate** — Task is ready once scope, prerequisites and authority are clear.
- **Expected output** — Task brief with scope, evidence, impact, acceptance, tracking and approvals.
- **Acceptance criteria** — No duplicate tracking; an engineer can execute and independently verify the task.
- **Required evidence** — Owner decision, current GitHub links, dependency state and acceptance plan.
- **Authorization boundary** — Create or modify tracking and begin implementation only as authorized.
- **Failure or escalation** — Return ambiguous scope to Product; continue independent authorized parts.
- **Related workflows** — [Acceptance criteria](../prototype/acceptance-criteria.md) · [Implementation](../ship-and-learn/implementation.md)
