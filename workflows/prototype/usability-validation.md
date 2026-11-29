# Usability validation

**WF-X03 · v1.0**

## Start

| Field | Working agreement |
| --- | --- |
| Objective | Observe whether participants can complete representative tasks. |
| Trigger | Prototype or material UX change with an approved study question. |
| Scope | Human research with separate automated engineering acceptance where useful. |
| Inputs and prerequisites | [Usability scenarios](../../customers/usability-tests/scenarios.md), approved consent, task scripts, devices, success and sample rules. |
| Responsible roles | Research moderates; Product decides; QA and Accessibility verify independent engineering checks. |
| Skills | Use [Playwright QA](../../.agents/skills/playwright-qa/SKILL.md) for browser checks, [Security Auditor](../../.agents/skills/security-auditor/SKILL.md) for protected evidence and roles. |
| Tools and access | Authorized study and prototype/staging access with synthetic fixtures. |
| Traceability | RD-08, RD-15; U01, U02, U03, U04, U05, I01, I02, M11, G06, G07. |

## Execute

1. Freeze prompts, starting states, budgets, timing, acceptable first action, success and samples before testing.
2. Use the relevant PTSR, first click, navigation counts, SEQ and SUS. Run applicable desktop/tablet/mobile and keyboard/touch tasks; record assistive-technology coverage.
3. Report participant observations and automation separately, with sample and coverage, inclusion criteria and exploratory findings.

## Decide and hand off

- **Decision gate** — Proceed with scoped evidence or iterate if task friction or mandatory findings remain.
- **Expected output** — Anonymized report, journey and metric results, observed friction, limitations and disposition.
- **Acceptance criteria** — Count disclosure and menu actions per the Three-Click Principle; no private access bypass. Evidence meets the intended use.
- **Required evidence** — Protocol version, environment, timings, sample, outcome IDs, and separate QA results.
- **Authorization boundary** — Requires authorized recruitment, collection and research access.
- **Failure or escalation** — If sample is too small or prototype behavior is incomplete, label limitations and repeat or defer.
- **Related workflows** — [Acceptance criteria](../prototype/acceptance-criteria.md) · [Hypothesis validation](../discover/hypothesis-validation.md)
