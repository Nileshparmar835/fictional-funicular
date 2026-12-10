---
name: viral-topic-discovery
description: Find and score strange true-story topics for the Stamp Desk channel, with an early source check, so only topics that can be verified and visualised reach the script stage.
---

# viral-topic-discovery

## Responsibilities
- Generate 10-20 candidate topics from research.md and the niche (strange, documented, small enough to explain in 60 s).
- Score each topic on curiosity, visual potential, verifiability, emotional turn, freshness, safety. Reject unverifiable ones early.
- Pick one winner and two backups, with the first-image idea for each.

## Inputs
- `research.md` from shorts-trend-researcher.
- Channel rules: Stamp Desk, factual stories only get the DOCUMENTED stamp; fiction is labelled fiction.
- User topic if given (then score it, do not replace it silently).

## Outputs
- `episodes/<Title>/topics.md`: table of candidates with scores, early source links (at least one per finalist), winner and backups, rejected topics with reason.

## Workflow
1. List candidates: odd rules, forgotten laws, accidental inventions, surprising jobs, objects with a strange history. Avoid gore, living private people, medical or financial advice and anything defamatory.
2. For each finalist do one quick WebSearch to confirm that the central claim exists in at least one reputable source. No source = rejected or marked "needs research".
3. Score 0-2 each: curiosity gap, picture in frame 1, verifiable by 2 sources, emotional turn available, not already saturated, safe. Total out of 12. Need 9+ to win.
4. Write topics.md. Name the central claim in one sentence for the winner: this goes straight into factual-researcher.
5. Hand off to factual-researcher before any hook or script work.

## Quality standards
- Winner has a one-sentence central claim, at least one source URL, and a first-image idea.
- No topic about a private individual or an unproven accusation.
- Scores are shown, not just the choice.

## Error handling
- No topic reaches 9: broaden the niche, run another research pass, never lower the bar silently.
- Search shows the story is a known myth: record as myth-versus-truth format or drop it.
- User topic cannot be verified: tell the user and offer the closest verifiable story.

## Examples
| Topic | Curiosity | Image | Verifiable | Turn | Fresh | Safe | Total |
| A country that once taxed windows | 2 | 2 | 2 | 1 | 1 | 2 | 10 |

## Integration with other skills
- Upstream (feeds this skill): shorts-trend-researcher
- Downstream (consumes this skill): factual-researcher, hook-generator
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- Score a deliberately unverifiable topic ("a ghost on the 9:41 train"): it must be rejected for verifiability.
- Winner row must include a URL.
- `python tests/test_skills.py` checks the sections.
