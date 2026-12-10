---
name: retention-analyst
description: Predict and later measure retention: map the script to expected swipe-away risks, then compare against Viewed-vs-Swiped and audience retention data once published, and feed lessons into the next hook.
---

# retention-analyst

## Responsibilities
- Before publishing: mark risk points (slow first 3 s, long explanation, no open loop for 10 s).
- After publishing: ingest the user's analytics numbers and compare to the prediction.
- Keep a learning log of hook type vs result.

## Inputs
- Script, outline, critic report; analytics (Viewed vs Swiped, average view duration, retention graph) supplied by the user.

## Outputs
- `episodes/<T>/retention.md` (predicted risk map, later actuals), `docs/analysis/hook_log.md` (type, result).

## Workflow
1. Run `python tools/retention_risk.py episodes/<Title>` for the rule-based risk map (retention.md), then estimate seconds per idea; flag stretches over 10 s without a new turn.
2. Check the first 3 s: picture, question, number.
3. After publication ask for the analytics; fill actuals; note the hook type and the result.
4. Propose one concrete change for the next episode.

## Quality standards
- Predictions are labelled predictions; no promise of virality.
- Compare like with like (same length, same channel).
- Small sample sizes are flagged.

## Error handling
- No analytics yet: leave the actuals blank, do not invent them.
- Conflicting numbers: use the platform export and say which.

## Examples
Risk: 0:12-0:24 only explanation, no new picture -> split with an insert and add a question.

## Integration with other skills
- Upstream (feeds this skill): shorts-quality-critic, shorts-scriptwriter
- Downstream (consumes this skill): hook-generator, viral-topic-discovery, shorts-trend-researcher
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- Run on the office-plant script: it lists risk points with times.
- With blank analytics the file keeps "actuals: pending".
- Section check.
