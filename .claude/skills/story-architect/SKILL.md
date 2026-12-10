---
name: story-architect
description: Turn a verified claim and winning hook into a beat outline with the Ricks-style escalation shape and a visual payoff, for 45-70 s Shorts. Hindi Stamp Desk by default; also covers the classic fiction route.
---

# story-architect

## Responsibilities
- Build a 18-26 beat outline: hook, pivot, rule or fact, escalation chain, false negative, reveal, emotional or deadpan turn, echo ending.
- Assign each beat a picture (what is on screen), a time target and a claim id (or "fiction").
- Make sure the ending changes the meaning of line 1.

## Inputs
- Hook and alternates from hook-generator; verified claims from factual-researcher; formula from competitor-video-analyst.
- Target duration (default 55-65 s) and speaking rate (3.1-3.7 words/s for Hindi after pauses, check with the voice).

## Outputs
- `episodes/<Title>/outline.md`: table of beats with time, picture, claim id, purpose.
- Cast and places list (names only) for character-designer.

## Workflow
1. Place milestones on the time axis: pivot 3-7 s, false negative 35-45 %, reveal 55-75 %, turn 75-85 %, ending in the last 5-8 s.
2. List the escalation chain ("so he..."), each step a new picture and a new question.
3. Mark the clue beat (`clue: true`, music silent) and the final visual consequence.
4. Check the ending echo: if the last image does not answer line 1, rewrite the ending, not the hook.
5. Hand off the outline to shorts-scriptwriter; hand cast/places to character-designer and 3d-scene-builder.

## Quality standards
- Every beat has a picture; no beat is only explanation.
- Facts map to claim ids; invented comic business is labelled as framing.
- Open loop at least every 10 s.
- Total word budget fits duration (words = seconds x 3.3 for Hindi).

## Error handling
- Outline too long: cut the weakest escalation step first, not the ending.
- Reveal arrives before 50 %: move a false negative earlier or split the story into two parts.
- No visual payoff: pick another ending image or another topic.

## Examples
| # | t | picture | claim | purpose |
| 1 | 0-3 | clerk sniffing a lock | C1 | hook |
| 9 | 38 | key does nothing | C2 | false negative |

## Integration with other skills
- Upstream (feeds this skill): hook-generator, factual-researcher, competitor-video-analyst
- Downstream (consumes this skill): shorts-scriptwriter, character-designer, storyboard-director
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- Outline for the office-plant film has pivot <=7 s and reveal between 55-75 %.
- Every row has picture and purpose.
- Section check in tests/test_skills.py.

## Classic route (write-fiction)
# Write Fiction

Plan cause and effect in BRIEF.md. Establish a rule, prove it cheaply, let the hero test it, escalate, offer false safety and reveal the missing information. Omit any beat that changes nothing. Use a different scene count whenever it improves the idea. Give each line one playable image. Write story.json as a list of unique id, spoken, speed and pause seconds. Start near 1.08. Read aloud, compress exposition and keep the final sentence short. Do a continuity pass on time, objects, character knowledge and eyelines. This is fiction. No research or validation of real events.
