---
name: sound-designer
description: Design the NumPy-synthesised music bed and sound effects: tension bed, the silent-music clue, stamp thud, paper rustle, and levels that keep the voice clear (-14 LUFS master).
---

# sound-designer

## Responsibilities
- Pick a music mood per beat; silence the bed on the clue beat.
- Place sfx (stamp, paper, whoosh, hit) on cuts and inserts.
- Keep voice intelligibility: music at least 12 dB under speech.

## Inputs
- Beats (`music`, `sfx`, `clue`), voice stems and timings.
- studio/soundkit.py.

## Outputs
- `output/music.wav`, `sfx.wav`, mixed audio, sound section of QA.txt.

## Workflow
1. Map moods to music cues; mark the clue beat.
2. Add sfx per insert; stamp sound identical in every episode.
3. Run `--steps sound`; check loudness and peak in finish.
4. Hand to rendering-engineer.

## Quality standards
- -14 LUFS, true peak <= -1.5 dBFS.
- Bed silent on the clue.
- The stamp sound is recognisable and short.

## Error handling
- Voice masked: lower music or EQ the bed.
- Peak over limit: lower master gain before the limiter.
- No royalty-free or copied music: only generated audio.

## Examples
Beat 14 `clue: true` -> music silent; beat 15 stamp sfx at 0.00 s of the cut.

## Integration with other skills
- Upstream (feeds this skill): voiceover-producer, camera-director
- Downstream (consumes this skill): rendering-engineer, shorts-quality-critic
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- `python -c "import studio.soundkit"` imports.
- finish QA reports LUFS and peak (full runs only).
- Section check.

## Classic route (score-fiction)
# Score Fiction

Rework sound.py for the new timeline. Remove old scene-specific hits. Compose a repeating interval or pulse and change it when the story turns. Use clock() for exact contact cues. Schedule anticipation before impact, a short attack at contact and quieter decay. Leave a gap before the decisive sound. Run python sound.py. Check narration, score, effects and mix separately. Reduce the score beneath speech, protect consonants and avoid clipping. Use a phone speaker check if available.
