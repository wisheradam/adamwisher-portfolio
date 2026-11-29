# Opportunity discovery

**WF-D03 · v1.0**

## Start

| Field | Working agreement |
| --- | --- |
| Objective | Translate evidence into bounded problems worth evaluating. |
| Trigger | New research, behavior, metrics, usability evidence or operational issue. |
| Scope | Discovery and synthesis across visitor and operator journeys. |
| Inputs and prerequisites | Evidence provenance, [Product goals](../../PRODUCT.md#product-goals), and current roadmap and metric context. |
| Responsible roles | Product synthesizes; Research, QA and Operations validate source boundaries. |
| Skills | Use domain Skills for evidence interpretation; use [Security Auditor](../../.agents/skills/security-auditor/SKILL.md) for private incidents. |
| Tools and access | Read approved evidence, aggregate measurements, and existing GitHub tracking. |
| Traceability | RD-07, RD-08, RD-09, RD-11, RD-15; C01, I01, A02, K05, U01, M11. |

## Execute

1. Cluster evidence by user, task and consequence. Deduplicate repeated reports and capture contradictions.
2. State affected persona, context, obstacle, impact and related metric. Separate observed facts from inferred causes.
3. Identify opportunity and alternative explanations without committing to a solution. Flag critical incidents for immediate authorized triage.

## Decide and hand off

- **Decision gate** — Advance with a supported problem or a clearly scoped hypothesis.
- **Expected output** — Opportunity brief with Evidence/Persona IDs, unmet job, impact, missing evidence and next decision.
- **Acceptance criteria** — Problem, proposed opportunity and confidence are distinct and traceable.
- **Required evidence** — Insight links, observation scope, denominators where applicable and evidence limitations.
- **Authorization boundary** — Research and triage do not authorize implementation.
- **Failure or escalation** — When evidence is weak, propose a validation step; route mandatory blockers to the accountable role.
- **Related workflows** — [Hypothesis validation](../discover/hypothesis-validation.md) · [Opportunity assessment](../prioritize/opportunity-assessment.md)
