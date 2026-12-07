# Opportunity assessment

**WF-P01 · v1.0**

## Start

| Field | Working agreement |
| --- | --- |
| Objective | Decide which opportunities justify discovery or delivery. |
| Trigger | Evidence-backed problem, bounded hypothesis or mandatory issue. |
| Scope | Compare value, feasibility, risk and ownership before scope approval. |
| Inputs and prerequisites | Opportunity brief, product objectives, metrics, constraints, dependencies and alternatives. |
| Responsible roles | Product owns assessment; Engineering, Design, Security and Operations provide input; owner approves. |
| Skills | Select [Next.js Engineering](../../.agents/skills/nextjs-engineer/SKILL.md), [Security Auditor](../../.agents/skills/security-auditor/SKILL.md) or [PostgreSQL Architecture](../../.agents/skills/postgresql-architect/SKILL.md) only for relevant constraints. |
| Tools and access | Roadmap, evidence register, code and cost/operations evidence as authorized. |
| Traceability | RD-15, RD-16; U01, E09, M11 and applicable G01–G12. |

## Execute

1. Assess user and business value, plausible metric movement, strategic fit, confidence, feasibility and hard dependencies.
2. Review privacy, security, accessibility, implementation and recurring cost, maintenance and failure risk.
3. Apply P0–P4 and mandatory gates first. Compare like candidates with RICE or documented qualitative trade-offs.

## Decide and hand off

- **Decision gate** — Record approve, investigate, defer or decline; advance only the approved scope.
- **Expected output** — Assessment with evidence, alternatives, gating risks, expected value, dependencies and decision.
- **Acceptance criteria** — Scope and approval are explicit. Estimates are sourced or left unknown.
- **Required evidence** — Traceable rationale, known costs and uncertainty, and qualified stakeholders’ input.
- **Authorization boundary** — Approval for assessment does not authorize implementation or spend.
- **Failure or escalation** — Escalate mandatory risks to accountable roles and seek evidence on consequential unknowns.
- **Related workflows** — [RICE scoring](../prioritize/rice-scoring.md) · [Backlog refinement](../prioritize/backlog-refinement.md)
