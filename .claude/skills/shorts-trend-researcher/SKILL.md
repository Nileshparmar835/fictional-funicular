---
name: shorts-trend-researcher
description: Research what is working in YouTube Shorts, TikTok and Reels animated and documentary-style storytelling before any topic or script is chosen. Writes research.md with separated observations, verified facts, hypotheses and unknowns.
---

# shorts-trend-researcher

## Responsibilities
- Find formats, hook patterns, lengths and pacing that are currently working, for the channel niche (Stamp Desk: strange true stories, deadpan clerk).
- Keep four buckets apart in every note: direct observation (seen first-hand), verified external information (2+ sources), hypothesis, unknown.
- Never copy a script, title, character, joke, voice or visual. Paraphrase patterns only.
- Date-stamp every source. Vendor and AI-tool blogs count as unverified until a second source agrees.

## Inputs
- Niche or channel brief (default: The Stamp Desk) and the language (default Hindi, everyday).
- Optional: a topic the user wants checked for fit.
- `docs/MarketResearch.md` and `docs/analysis/ricks_clips/COMPARISON.md` as the standing baseline.

## Outputs
- `episodes/<Title>/research.md`: formats working now (3-6), saturated formats, hook patterns (paraphrased), chosen format and why, source list with retrieval dates, four-bucket evidence table.
- A short "what changed since MarketResearch.md" note when new facts contradict the baseline.

## Workflow
1. Read the baseline docs first so the search adds new information instead of repeating it.
2. Send 3-6 WebSearch queries in the same turn, using the current year, covering YouTube Shorts, TikTok, Reels, "animated storytime", "documentary shorts", "retention hook first 3 seconds". Use mode "standard"; switch to "extended" only if results are thin.
3. WebFetch the two or three most useful pages. Channel pages and feeds are often blocked: record that as an unknown, do not guess numbers.
4. Sort every finding into the four buckets. A number from a vendor blog is a hypothesis until a second source repeats it.
5. Pick one or two formats for the film and say why they suit the topic. Write the source list as markdown links with the date.
6. Hand off to viral-topic-discovery (topics) and hook-generator (hook patterns).

## Quality standards
- Every claim in research.md has a bucket label and a source or the word "unknown".
- No metrics are quoted without a source. No claim that a video "will go viral".
- Patterns are paraphrased; no title or line is copied.
- Research is only for topic, format and hook choice (CLAUDE.md rule 3), never for copying.

## Error handling
- Search tool unavailable: write "not verified this session" at the top and fall back to docs/MarketResearch.md.
- Page blocked (robots, login, 403): log it under unknowns, do not use a mirror or cache.
- Sources disagree: list both, mark hypothesis, do not average.
- Only one source for a number: keep it as hypothesis.

## Examples
Input: "Find what works for 60 s Hindi true-story Shorts".
Output (research.md excerpt):
`| Finding | Bucket | Source |` / `| Narrated mystery with a first-image paradox holds viewers | observation | docs/analysis/ricks_clips/COMPARISON.md |` / `| Shorts seed audience decides reach | hypothesis (vendor blog, 1 source) | <link>, 2026-12-09 |`

## Integration with other skills
- Upstream (feeds this skill): user brief, production-orchestrator
- Downstream (consumes this skill): viral-topic-discovery, hook-generator, shorts-scriptwriter, competitor-video-analyst
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- Run it on the topic "office plant promoted"; research.md must contain the four bucket labels and at least one dated source or an explicit "unknown".
- Feed it a blocked URL: it must record an unknown, not invent data.
- `python tests/test_skills.py` confirms the skill has all required sections.
