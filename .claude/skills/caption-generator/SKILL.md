---
name: caption-generator
description: Generate word-timed captions: big white text with black outline, short groups, never over faces, readable at quarter scale; also covers the colour grade for contrast.
---

# caption-generator

## Responsibilities
- Break the script into 1-3 word caption groups aligned to voice timings.
- Style: white, black stroke, safe margins, highlight on the key word.
- Export an SRT and the on-screen caption data in film.json.

## Inputs
- Script text, voice timing JSON, camera plan (where faces are).

## Outputs
- Caption groups in film.json, `output/Film.srt`, caption check notes.

## Workflow
1. Take word timing from the voice step (phrase timing when only chunk times exist: say so).
2. Group words (<= 3 words or 18 characters in Devanagari).
3. Check position against faces in Storyboard.jpg; move captions to a safe zone.
4. Verify at quarter scale; fix muddy shots through grading.
5. Hand to shorts-video-editor.

## Quality standards
- Captions on screen the whole time the narrator speaks.
- Devanagari renders correctly (shaping, matras); font from studio/stage/fonts.
- No spelling differences from the script.

## Error handling
- Wrong glyphs: use the bundled Devanagari font; do not fall back to the system font.
- Caption timing drift: re-derive from the latest voice file.

## Examples
Caption group: "भाप / बनी / और ऊपर" with start 12.40 s, end 13.60 s.

## Integration with other skills
- Upstream (feeds this skill): voiceover-producer, camera-director
- Downstream (consumes this skill): shorts-video-editor, rendering-engineer
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- SRT parses with no overlapping times.
- Max 3 words per group on a Hindi sample.
- Section check.

## Classic route (grade-color)
# Grade Color

Define warm, neutral and threatening palettes according to the plot. Preserve costume identity across lighting changes. Review the final ImageChops and ImageEnhance operations in film.py. Match exposure and black levels where two angles depict the same room. Render captions last. Keep short bold white groups with a dark stroke, away from faces, price tags and platform controls. Check the sheet at one quarter scale and fix muddy dark shots.
