---
name: shorts-scriptwriter
description: Write the retention-first narration script for a Short (default: everyday Hindi, Mr Footnote voice) from a verified claim list and a story outline, mixing Ricks-style mechanics with natural spoken Hindi, then validate it with the Hindi checklist.
---

# shorts-scriptwriter

## Responsibilities
- Turn the beat outline into one-idea-per-line narration with a delivery per beat.
- Apply the formula mechanics (paradox line 1, "You see," pivot, escalation chain, false negative, reveal at 55-75 %, ending that re-reads line 1) in the language the film uses.
- Write everyday Indian Hindi: loanwords in Devanagari, numbers as words, short sentences, no shuddh or newspaper words.
- Use only verified claims; hedge or cut uncertain details; never put a DOCUMENTED stamp on fiction.
- Run the Hindi script checklist and fix failures before hand-off.

## Inputs
- Outline from story-architect, winning hook from hook-generator, verified claims and uncertain list from factual-researcher.
- `docs/HindiStyleGuide.md`, `tools/hindi_everyday.json`, `.claude/skills/supertonic-script-writing/SKILL.md` (expression tags and Supertonic rules).
- Language and narrator from film.json (`narrator.engine`).

## Outputs
- `episodes/<Title>/script.md` (numbered lines with delivery, tag, pause, on-screen caption).
- Draft `beats` for film.json (spoken, delivery, speed, pause).
- `episodes/<Title>/script_check.txt`: output of `tools/hindi_script_check.py` and the 14-point checklist score.

## Workflow
1. Read the outline and the verified list. Mark every sentence that carries a fact with its claim id.
2. Write line 1 (the winning hook), then the pivot ("दरअसल," / "You see,") inside 3-7 s, then escalate with "so" chains. One idea per line, 4-12 words (Hindi up to 16).
3. Add the false negative (the obvious fix "did nothing"), the reveal introduced by "और फिर,"/"Well," at 55-75 %, the narrator's emotional or deadpan turn, then an ending that re-reads line 1 in a new light. No question to the audience, no "like and subscribe".
4. Hindi pass: replace stiff words with the vocabulary list, spell numbers and names as they sound, use `.` not `।`, at most one expression tag per beat, vary speed 0.95-1.15 and pauses 0.14-0.55 s.
5. `python tools/hindi_script_check.py episodes/<T>/film.json` (0 failures required) and `python tools/supertonic_lint.py`. Score the checklist in docs/HindiStyleGuide.md (11/14 minimum).
6. Self-review against the formula table, rewrite anything below standard, then hand off to voiceover-producer and storyboard-director.

## Quality standards
- Hook picture + question in 3 s; open loop every 8-10 s; false answer then true answer; emotional or deadpan turn; echo ending.
- Hindi checklist 11/14 or better and zero automatic failures.
- Every factual sentence traces to a verified claim; uncertain details absent.
- Original wording, never a transcript of a reference clip.

## Error handling
- Checker finds digits or Latin letters: spell numbers, transliterate English words into Devanagari (see english_loanwords_ok).
- Line too long for Supertonic chunking: split at the natural pause.
- A fact cannot be traced: remove the sentence.
- Script reads like a translation: rewrite from the picture, not from an English line.

## Examples
Bad: "जलवाष्प बनने पर वह वायुमंडल में चला गया." Good: "भाप बनी, और ऊपर चली गई." Hook: "यह आदमी 1696 में खिड़कियों पर टैक्स भरता था." (numbers as words in the real file: "सोलह सौ छियानवे").

## Integration with other skills
- Upstream (feeds this skill): story-architect, hook-generator, factual-researcher
- Downstream (consumes this skill): voiceover-producer, storyboard-director, shorts-quality-critic, retention-analyst
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- Run `python tools/hindi_script_check.py episodes/The-Office-Plant-That-Got-Promoted/film.json`: expect 0 failures.
- Insert a digit into a beat: the checker must fail.
- Insert जलवाष्प: it must be flagged with the preferred word.

## Classic English blueprint (kept from viral-animated-script, for English/Nicole films)
## 4. Script blueprint (time targets for a 45-85 s film)
- 0-3 s: hook line plus a visual question.
- 3-10 s: state the rule or the strange fact; no backstory.
- Every 8-10 s: a new question, a reveal or a turn so there is always an open loop. Never explain what the viewer already understands.
- About 35-45 %: the false answer (a theory the viewer will also guess) so they feel clever, then get proven wrong.
- About 55-65 %: the clue line (`"clue": true`, music silent).
- About 75-85 %: the emotional turn, spoken by the narrator in a quiet, short line.
- Final 5-8 s: a visual consequence that answers the hook image, ideally echoing line 1 so the video loops and invites a replay.
- Do not end on a moral, a question to the audience or "like and subscribe". End on the image. Put calls to action in the pinned comment, not the video.
- One idea per line. Spoken line 4-12 words. Cut any line that does not add a question, an answer or a feeling.
