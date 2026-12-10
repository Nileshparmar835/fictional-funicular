---
name: shorts-quality-critic
description: Independent critic that scores the package (research, claims, script, voice, storyboard, final) against the standards, and blocks hand-off below threshold. Reviews files, not intentions.
---

# shorts-quality-critic

## Responsibilities
- Score hook, structure, Hindi naturalness (checklist), factual status, visual variety, audio metrics, originality.
- List defects by file and shot or line number with a concrete fix.
- Refuse approval when the fact gate is not passed, or when a DOCUMENTED stamp is unsupported.

## Inputs
- All stage outputs in `episodes/<T>/`, `output/` reports, the checklists.

## Outputs
- `episodes/<T>/critic_report.md`: scores, blockers, fixes, verdict (PASS / REPAIR / BLOCK).

## Workflow
1. Run the mechanical gates in one go: `python tools/critic_check.py episodes/<Title>` (fact gate, Hindi check, lint, voice warnings; verdict PASS/REPAIR/BLOCK, writes critic_report.md). Then judge the rest by reading.
2. Run `python tools/hindi_script_check.py` and `python tools/supertonic_lint.py`.
3. Read VoiceReport/audio eval and Storyboard notes; look for monotone or clipped audio flags.
4. Score the 14-point Hindi checklist and 8-point script review; compare with the formula.
5. Write verdict with blockers first. Say what cannot be judged without listening (naturalness).

## Quality standards
- A fresh read: do not trust the author's summary.
- Every defect cites a file and line or shot number.
- Never rates a voice human-like from metrics alone.

## Error handling
- Missing file: verdict BLOCK, list it.
- Contradictory results (lint passes, checklist fails): report both.

## Examples
Defect: script.md line 9 uses "आवश्यकता" -> say "ज़रूरत". Verdict: REPAIR.

## Integration with other skills
- Upstream (feeds this skill): every production skill
- Downstream (consumes this skill): production-orchestrator, retention-analyst
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- Run on a film with an unverified factual claim: verdict must be BLOCK.
- Run on the office-plant film: report lists the one known warning (no question in line 1).
- Section check.
