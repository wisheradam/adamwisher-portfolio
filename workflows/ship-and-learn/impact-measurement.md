# Impact measurement

**WF-S04 · v1.0**

## Start

| Field | Working agreement |
| --- | --- |
| Objective | Compare released outcomes against a versioned baseline and product expectation. |
| Trigger | Authorized rollout or completed experiment reaches the declared observation window. |
| Scope | Outcome evaluation, including missing and inconclusive results. |
| Inputs and prerequisites | Predeclared outcome, [metric rules](../../METRICS.md#registry-conventions), baseline, release/experiment info and approved access. |
| Responsible roles | Product Analytics measures; Product interprets; Privacy reviews; Engineering helps trace change. |
| Skills | Use [Security Auditor](../../.agents/skills/security-auditor/SKILL.md) for sensitive evidence and relevant domain guidance for instrument limits. |
| Tools and access | Approved aggregate data, sample and release records. Instrumentation changes require separate scope. |
| Traceability | RD-12, RD-13, RD-15; U01, U02, U04, I01, I02, E09, M11 as applicable. |

## Execute

1. Align baseline and post windows, cohort definitions, sources, denominators, minimums, exclusions and version. Measure coverage separately.
2. Calculate the comparison using the metric registry and disclose uncertainties, missing evidence and confounders.
3. Record positive, negative, inconclusive or unmeasured. Continue, investigate regression, extend approved measurement or declare the gap respectively.

## Decide and hand off

- **Decision gate** — Accept the conclusion only within the method and coverage actually supported.
- **Expected output** — Outcome brief with metric/version, window, baseline/post, samples, coverage, interpretation and next action.
- **Acceptance criteria** — Measurement can be reproduced; engineering CI and production checks are not product outcomes.
- **Required evidence** — Approved source references, redacted aggregates, sample/exclusion notes and version context.
- **Authorization boundary** — Use approved data and privacy rules; a result does not authorize new work.
- **Failure or escalation** — If no valid baseline or sample exists, report unmeasured or insufficient evidence and define the smallest needed validation.
- **Related workflows** — [Production validation](../ship-and-learn/production-validation.md) · [Retrospective](../ship-and-learn/retrospective.md)
