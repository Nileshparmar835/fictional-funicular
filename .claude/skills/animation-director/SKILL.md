---
name: animation-director
description: Direct character performance: pose, energy, expression, prop actions and continuity per beat, so the toon 3D actors act the narration instead of standing still.
---

# animation-director

## Responsibilities
- Choose pose, energy and mood per beat from the film.json vocabulary.
- Keep action continuity: a prop picked up stays in hand until placed.
- Make the stamp moment (DOCUMENTED) a clear, repeatable action with a beat of stillness before it.

## Inputs
- Beats and cast from film.json; storyboard review notes.
- docs/FilmSpec.md pose and energy vocabulary.

## Outputs
- Updated beat fields (`pose`, `energy`, `mood`, `inserts`), `episodes/<T>/animation_notes.md`.

## Workflow
1. List what the narrator line implies physically (look, reach, flinch, stamp).
2. Set pose and energy; vary across five beats minimum so the film never idles.
3. Check continuity table: object, in-hand from beat to beat.
4. Re-run `--steps direct,preview` and read Storyboard.jpg for stiffness.
5. Hand to camera-director.

## Quality standards
- No two adjacent beats with identical pose and energy unless intentional.
- Every prop interaction has a start and an end.
- Stamp gesture identical each episode.

## Error handling
- Pose name not in vocabulary: use the nearest and note the gap; add to engine only through 3d-scene-builder.
- Limb clipping: lower energy or change place framing.

## Examples
Beat 12 "और फिर, उसने मुहर उठाई." pose `reach`, energy 2, insert `stamp` rising.

## Integration with other skills
- Upstream (feeds this skill): storyboard-director, character-designer, 3d-scene-builder
- Downstream (consumes this skill): camera-director, rendering-engineer
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- Continuity table has no object appearing without a pick-up.
- Section check.

## Classic route (animate-actors)
# Animate Actors

Use actor with a projected foot point and scale. Key a readable anticipation, contact and recovery. Change brows and pupils before turning the head. Offset blink, body and hand motion. Use walk only while translating the body and attach carried props to hand coordinates. Add a new articulated action to actors.py where needed. Reuse the actual memory scene for a photograph. Compare frames immediately before, at and after impact. Inspect the character with captions hidden for a sound-off test.
