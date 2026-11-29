# Roadmap review

**WF-P03 · v1.0**

## Start

| Field | Working agreement |
| --- | --- |
| Objective | Reconcile sequencing against evidence, dependencies and capacity. |
| Trigger | Monthly or after a release, incident, material evidence or architecture decision. |
| Scope | Existing initiatives, horizons, risks and stakeholder decisions. |
| Inputs and prerequisites | Current ROADMAP.md, current PR heads, metric coverage, evidence and approved constraints. |
| Responsible roles | Product leads; owners of initiatives and Release contribute; owner approves material changes. |
| Skills | Use [Release Engineering](../../.agents/skills/release-engineer/SKILL.md) for changed stacks or release dependencies. |
| Tools and access | Repository, GitHub read access and approved evidence summaries. |
| Traceability | RD-15 and affected initiatives; T10, U01, I01, E09, M11. |

## Execute

1. Check actual implementation, approval, release and verification status separately. Link the candidate/version for each update.
2. Review hard dependencies, risks, gates, capacity and costs. Identify independent parallel work.
3. Preserve stable initiative IDs and status model. Propose sequencing updates and record the owner decision and review trigger.

## Decide and hand off

- **Decision gate** — Adopt only approved changes to priority, constraints or scope.
- **Expected output** — Reviewed initiative IDs, changes, evidence, unresolved dependencies and decision record reference.
- **Acceptance criteria** — Statuses have evidence; unresolved constraints and owners are visible.
- **Required evidence** — Current branch/PR state, risk register and scoped metric coverage.
- **Authorization boundary** — Review gives no release, provisioning or implementation authorization.
- **Failure or escalation** — Retain prior decision when evidence is insufficient; mark affected initiative blocked or deferred as appropriate.
- **Related workflows** — [Backlog refinement](../prioritize/backlog-refinement.md) · [Retrospective](../ship-and-learn/retrospective.md)
