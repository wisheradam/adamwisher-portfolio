# Acceptance criteria

**WF-X04 · v1.0**

## Start

| Field | Working agreement |
| --- | --- |
| Objective | Translate intent into measurable acceptance and required evidence. |
| Trigger | A solution enters refinement or an existing change needs a testable boundary. |
| Scope | Functional, UX/UI, accessibility, technical, privacy, security, performance and release criteria. |
| Inputs and prerequisites | Approved scope, route/state matrix, [metric registry](../../METRICS.md), risk and gate applicability. |
| Responsible roles | Product and QA define criteria; Engineering, Security and Release check coverage. |
| Skills | Use [Playwright QA](../../.agents/skills/playwright-qa/SKILL.md), [Security Auditor](../../.agents/skills/security-auditor/SKILL.md) and [Release Engineering](../../.agents/skills/release-engineer/SKILL.md) as applicable. |
| Tools and access | Existing task/PR, metric guidance and authorized candidate review environment. |
| Traceability | RD-01, RD-08, RD-15; I01, D01, T10, applicable G01–G12. |

## Execute

1. Describe starting state, action, observable result and failure case; include environment, authority and setup.
2. Map criteria to Metric IDs and applicable mandatory gates. Cover protected, public, draft and published states where relevant.
3. Specify method, exact evidence, evidence owner and negative/recovery paths. Review omissions explicitly.

## Decide and hand off

- **Decision gate** — Criteria and coverage approved before implementation.
- **Expected output** — Checklist with criterion, method, environment, evidence owner/result and Metric/gate IDs.
- **Acceptance criteria** — Requirements are reproducible and use existing thresholds. Mandatory scope is explicit.
- **Required evidence** — Reviewed scope, test matrix, product and release constraints.
- **Authorization boundary** — Acceptance planning does not authorize tests or operations outside scope.
- **Failure or escalation** — Escalate ambiguous requirements or unmeasurable gates before release work.
- **Related workflows** — [Backlog refinement](../prioritize/backlog-refinement.md) · [Implementation](../ship-and-learn/implementation.md)
