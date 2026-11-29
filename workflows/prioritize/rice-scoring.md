# RICE scoring

**WF-P02 · v1.0**

## Start

| Field | Working agreement |
| --- | --- |
| Objective | Compare eligible initiatives using consistent evidence. |
| Trigger | Same-priority alternatives with reasonably comparable estimates. |
| Scope | Discretionary scoring after priority, mandatory gates and hard dependencies. |
| Inputs and prerequisites | [Roadmap prioritization](../../ROADMAP.md#priorities-and-horizons), comparable candidates and sourced inputs. |
| Responsible roles | Product/Analytics gather inputs; Engineering estimates effort; owner reviews priority. |
| Skills | Use [Release Engineering](../../.agents/skills/release-engineer/SKILL.md) if a release dependency constrains comparison. |
| Tools and access | Existing approved evidence and a worksheet or calculation in existing tracking. |
| Traceability | RD-15, RD-16; U01, E09, M11 as applicable. |

## Execute

1. Use a shared reach window and unit, comparable impact scale, evidence-backed confidence fraction and total effort in person-weeks.
2. Compute Reach × Impact × Confidence / Effort. Log input values, sources, assumptions, uncertainty and comparable cohorts. Check effort is positive.
3. Use qualitative impact/effort and identify the missing input when numbers are unavailable. Apply gates, priority bands and dependencies ahead of ranking.

## Decide and hand off

- **Decision gate** — Ranking is advisory; owner confirms prioritization where required.
- **Expected output** — Record candidate, reach/window, impact/unit, confidence/source, effort/team, score or evidence gap, rationale and decision.
- **Acceptance criteria** — Inputs and arithmetic reproduce; priority or dependency overrides are explained.
- **Required evidence** — Source links, input versions and comparable units.
- **Authorization boundary** — Scoring does not authorize scope, changes or release.
- **Failure or escalation** — Reject invented, incompatible or stale values; use qualitative comparison.
- **Related workflows** — [Opportunity assessment](../prioritize/opportunity-assessment.md) · [Roadmap review](../prioritize/roadmap-review.md)
