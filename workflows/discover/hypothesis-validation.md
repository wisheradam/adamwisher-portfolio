# Hypothesis validation

**WF-D04 · v1.0**

## Start

| Field | Working agreement |
| --- | --- |
| Objective | Test a product hypothesis with a predeclared decision rule. |
| Trigger | An opportunity depends on uncertain behavior, value or cause. |
| Scope | Research, staged trials or controlled comparisons appropriate to the claim. |
| Inputs and prerequisites | Falsifiable statement, affected cohort, instrument, baseline, sample plan and approved environment. |
| Responsible roles | Product defines decision; Research/Analytics execute; Privacy and QA review. |
| Skills | Load [Playwright QA](../../.agents/skills/playwright-qa/SKILL.md) for separate controlled acceptance and [Security Auditor](../../.agents/skills/security-auditor/SKILL.md) if evidence handling is sensitive. |
| Tools and access | [Measurement profiles](../../METRICS.md#registry-conventions) and authorized research or isolated testing tools. |
| Traceability | RD-08, RD-15; U01, U02, U04, I01, I02, M11. |

## Execute

1. Declare claim, comparison, threshold, sample, exclusions and decision rule before collecting data.
2. Run approved method, track deviations and evidence quality, and assess alternative explanations and limitations.
3. Classify the scoped hypothesis VALIDATED, CONTRADICTED or INSUFFICIENT EVIDENCE; record empirical status separately from owner approval.

## Decide and hand off

- **Decision gate** — Advance only where the intended product decision is supported or explicitly scoped to bounded discovery.
- **Expected output** — Validation brief with observed result, denominator, status, confidence and next action.
- **Acceptance criteria** — Decision follows predeclared criteria and applicable measurement minima, or is explicitly inconclusive.
- **Required evidence** — Protocol version, scope, dates, environment, coverage, measurements and contradictions.
- **Authorization boundary** — Only approved trials and collection; approval is independent of validation.
- **Failure or escalation** — Stop for invalid or unsafe data; revise and document a new protocol instead of silently changing the rule.
- **Related workflows** — [Opportunity assessment](../prioritize/opportunity-assessment.md) · [Usability validation](../prototype/usability-validation.md)
