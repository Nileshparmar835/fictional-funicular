---
name: camera-director
description: Direct shot rhythm and camera movement: cut every 1.0-1.6 s on average, push-ins on reveals, cutaway inserts for facts, framing that keeps captions off faces.
---

# camera-director

## Responsibilities
- Set shot duration, framing and move per beat through autodirect settings or `shots` overrides.
- Time cuts to the narration so a picture changes with every new idea.
- Reserve a held or slow shot for the emotional turn and the final image.

## Inputs
- Storyboard from storyboard-director, animation notes, voice timings.

## Outputs
- film.json `shots` overrides and beat fields, `episodes/<T>/camera_plan.md`.

## Workflow
1. Read timings from the voice step.
2. Assign shot types: wide, medium, close, insert (document, stamp, number card).
3. Check the mean shot length (target 1.0-1.6 s) in the preview log.
4. Keep a moving camera in every shot of a real story reference style (slow push, drift), but never shake.
5. Hand to rendering-engineer.

## Quality standards
- Mean shot length in range; no shot over 3.5 s except the final hold.
- Facts are shown, not only said.
- Captions never cover a face.

## Error handling
- Cuts out of sync with voice: re-time from the new voice report.
- Too many cuts (<1.0 s): merge shots.

## Examples
Reveal beat: close push-in 1.4 s, then insert of the stamped page 0.9 s.

## Integration with other skills
- Upstream (feeds this skill): storyboard-director, animation-director, voiceover-producer
- Downstream (consumes this skill): rendering-engineer, shorts-video-editor, caption-generator
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- Compute the mean shot length from a shots list: must fall in 1.0-1.6.
- Section check.

## Classic route (direct-camera)
# Direct Camera

Use output/beats.json and words.json as the clock. Write strictly increasing timeline.json cuts from 0 to the last anchor and a shot label per interval. Implement each numbered shot in film.py frame(), removing stale example events including the final blackout and flashes. For a new edit use t for authored time, u for shot fraction and real for subtitles. Establish geography before inserts, cut from gaze to object and reverse for reaction. Try a lateral move, a motivated push and a still reveal. Hold clues long enough to read. Check the first and last frame of every transition.
