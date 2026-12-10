---
name: hook-generator
description: Write and score ten first lines for a verified topic, choose the one that makes a picture and an unanswered question in the first three seconds, and give frame 1. Works in everyday Hindi or English.
---

# hook-generator

## Responsibilities
- Produce 10 distinct hooks in hooks.md, each with its first image.
- Score each 0-3 on image, question, stakes, payoff and (Hindi) everyday-word naturalness.
- Pick the winner and keep the two best as alternates for A/B or a later part.
- Hooks only use facts that are verified (or are clearly the narrator's deadpan framing).

## Inputs
- Verified claim list from factual-researcher and winner from topics.md.
- Hook patterns from research.md (paraphrased) and the formula in docs/analysis/ricks_clips/COMPARISON.md.
- Language: Hindi (default) uses docs/HindiStyleGuide.md and tools/hindi_everyday.json.

## Outputs
- `episodes/<Title>/hooks.md`: 10 lines, scores, frame-1 description, winner, two alternates.

## Workflow
1. Write 10 hooks across types: paradox with matching image, impossible rule, number, consequence before cause, deadpan understatement, contradiction ("this is legal"), question the picture answers wrongly.
2. Law of the hook: line 1 is 8-14 words, concrete, visual; never "Hi", "Today" or "Have you ever". The picture in frame 1 shows the strange thing.
3. Hindi: write in everyday words, spell numbers as words, no danda. Run `python tools/hindi_script_check.py` on the lines.
4. Score and pick. Check the pivot: the second line ("You see," style) must be able to follow within 3-7 s.
5. Hand the winner to story-architect with the ending echo idea (last image answers line 1).

## Quality standards
- Winner scores 9/12 or better and has a frame-1 image.
- No clickbait the video does not pay off. No claim beyond the verified list.
- Hindi hooks pass hindi_script_check with 0 failures.

## Error handling
- All hooks score low: change the angle (different first image), not just the wording.
- Hook needs an unverified fact: drop it.
- Hindi check reports stiff words: replace using the avoid_map suggestion.

## Examples
Hook 3 (winner): "इस आदमी की नौकरी है, ताले को सूँघना." Frame 1: clerk sniffing a lock. Scores image 3 question 3 stakes 2 payoff 3.

## Integration with other skills
- Upstream (feeds this skill): factual-researcher, viral-topic-discovery, shorts-trend-researcher
- Downstream (consumes this skill): story-architect, shorts-scriptwriter, storyboard-director
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- Generate hooks for any verified topic: file must contain 10 numbered lines and a winner.
- Run `python tools/hindi_script_check.py` on a Hindi hook with the word जलवाष्प: it must fail and suggest भाप.
- Section check by tests/test_skills.py.
