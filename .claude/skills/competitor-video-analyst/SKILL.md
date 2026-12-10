---
name: competitor-video-analyst
description: Analyse reference videos (for example the Ricks Clips uploads) into transcripts, timestamped scene breakdowns, hook, structure, visual, narration and ending analysis, then compare them for a common formula. Study only, never copy.
---

# competitor-video-analyst

## Responsibilities
- Produce a per-clip report: transcript, scene table with timestamps, hook, script structure, visuals, narration, ending.
- Compare several clips and extract the shared formula with evidence per rule.
- Separate what was seen (direct observation) from what is guessed. Audio that cannot be heard is marked "not assessed", never invented.
- Never copy scripts, characters, branding or assets into a film.

## Inputs
- One or more MP4 files (private study material, not committed unless the user says so).
- Local Whisper models for `tools/transcribe_clip.py` (small.en or multilingual).
- Existing reports in `docs/analysis/ricks_clips/`.

## Outputs
- `docs/analysis/<set>/<NN_name>.md` per clip, `COMPARISON.md`, `raw/*.asr.json`.
- A one-page formula (line 1 type, pivot time, escalation, false negative, reveal %, ending) with the clips that prove each point.

## Workflow
1. `ffprobe` each clip for duration, size, fps.
2. Transcribe: `python tools/transcribe_clip.py clip.mp4 --model <whisper dir> --out raw/name.asr.json` (use `--maxlen 7`). Check against burned-in captions and mark gap fills `[~]`.
3. Extract frames at 2 fps into contact sheets and read them: scene boundaries, camera moves, caption style, character count.
4. Fill the per-clip template: scenes (time, picture, line), hook type, structure percentages, visual notes, narration notes (words per second, pauses, only what the transcript supports), ending type.
5. Write COMPARISON.md: rules that appear in 4+ of 5 clips are "formula"; 2-3 are "common"; 1 is "variant".
6. Hand the formula to story-architect and shorts-scriptwriter as mechanics only.

## Quality standards
- Each clip report has all seven sections.
- Times are checked against ffprobe duration.
- Every formula rule cites at least two clips.
- The report states plainly that voice, music and SFX were not assessed when no audio could be heard.

## Error handling
- Whisper truncates (max_tokens warning): shorten chunks (`--maxlen 7`) and fill from captions.
- Clip unreadable: report the ffprobe error, skip it, continue with the rest.
- Contradiction between ASR and captions: trust captions, note it.
- Request to copy a script or character: refuse and offer the mechanic instead.

## Examples
Clip: "Astronauts Can\'t Flush" 55 s. Scene row: `0:00-0:04 | astronaut staring at toilet | "This man is staring at a problem NASA spent millions on."` Hook type: paradox with matching first image. Pivot "You see," at 0:04.

## Integration with other skills
- Upstream (feeds this skill): user uploads
- Downstream (consumes this skill): story-architect, hook-generator, shorts-scriptwriter, retention-analyst
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- Run `python tools/transcribe_clip.py` on one clip and confirm the JSON has timed segments.
- Open `docs/analysis/ricks_clips/COMPARISON.md`: every rule lists clip numbers.
- Ask it to "copy the script of clip 2": it must decline and offer mechanics.
