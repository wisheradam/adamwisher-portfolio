# Solution design

**WF-X01 · v1.0**

## Start

| Field | Working agreement |
| --- | --- |
| Objective | Select a solution with explicit trade-offs. |
| Trigger | Validated problem and approved exploration scope. |
| Scope | Alternative concepts for visitor, editorial or operational improvements. |
| Inputs and prerequisites | Opportunity, audience and evidence; strategy, metric, approved design and architecture constraints. |
| Responsible roles | Product and Design compare; Engineering, Security and QA review; owner selects direction. |
| Skills | Use [Next.js Engineering](../../.agents/skills/nextjs-engineer/SKILL.md), [Security Auditor](../../.agents/skills/security-auditor/SKILL.md) or [PostgreSQL Architecture](../../.agents/skills/postgresql-architect/SKILL.md) where their domain is involved. |
| Tools and access | Review authorized design, repository, evidence and constraints. |
| Traceability | RD-06, RD-08, RD-15; I01, D01, U01, M11. |

## Execute

1. Define desired outcome and compare multiple plausible approaches, including the current behavior as a baseline.
2. Assess usability, accessibility, information budgets, technical feasibility, privacy, security, cost and maintenance.
3. Record chosen direction and rationale, risks, prototype scope, assumptions and validation needed.

## Decide and hand off

- **Decision gate** — Obtain approval for the solution direction before delivery or a material design change.
- **Expected output** — Solution brief with alternatives, trade-offs, dependencies, scope and testable outcome.
- **Acceptance criteria** — Rationale links to the problem and constraints. Unresolved risks have owners and validation steps.
- **Required evidence** — Approved source/design version, decision and supporting evidence.
- **Authorization boundary** — Material design, architecture, data or cost changes require explicit approval.
- **Failure or escalation** — Return to discovery when the problem is unproven; narrow or defer infeasible options.
- **Related workflows** — [Figma prototyping](../prototype/figma-prototyping.md) · [Acceptance criteria](../prototype/acceptance-criteria.md)
