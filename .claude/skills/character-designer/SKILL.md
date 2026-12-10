---
name: character-designer
description: Design a small original cast for each film (Mr Footnote recurs as the Stamp Desk host) with distinct silhouettes, outfits, palettes and props, defined in film.json. Never reuse another film's cast or a protected character.
---

# character-designer

## Responsibilities
- Create 2-4 characters driven by the plot, each with a silhouette, palette, one signature prop and a way of moving.
- Keep Mr Footnote consistent across episodes: deadpan face, rubber stamp, desk, paper stacks.
- Check originality: no known character, mascot or brand figure.

## Inputs
- Outline and cast list from story-architect.
- Existing cast schema in docs/FilmSpec.md and `studio/stage/kit/`.

## Outputs
- `film.json` `cast` section, `output/Cast.jpg`, `episodes/<T>/cast.md` (name, role, silhouette note, palette hex, prop).

## Workflow
1. Read the cast list. For each character choose a role: host, subject, antagonist-object.
2. Pick colours with enough contrast against the place (check Cast.jpg at quarter scale).
3. Define props with ids so beats can insert them.
4. Compare against the Mr Footnote sheet (docs/ or the first Stamp Desk film) so the host stays recognisable.
5. Hand to 3d-scene-builder and animation-director.

## Quality standards
- Each character reads at thumbnail size; no two share a silhouette.
- Every character is original (CLAUDE.md rule 7).
- Mr Footnote identical in every episode except pose.

## Error handling
- Clash with an existing cast: rename and redesign.
- Prop missing in kit: add it to props.js.
- Needs a real person: use a stylised non-identifiable figure or a prop, never a likeness.

## Examples
Mr Footnote: grey cardigan, round glasses, brass stamp "DOCUMENTED", palette #8a8f98 / #d9a441, slow blink.

## Integration with other skills
- Upstream (feeds this skill): story-architect
- Downstream (consumes this skill): 3d-scene-builder, animation-director, storyboard-director
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- Cast.jpg regenerates from film.json with no errors.
- Cast names unique across `episodes/*/film.json` for non-host characters.
- Section check.

## Classic route (cast-story)
# Cast Story

List each role, goal, silhouette, accent color, prop, characteristic gesture, and what they know. Combine duplicate functions. Write cast.json and update actors.py plus production.py together. The example indexes Linda 0, Dex 1 and Keeper 2, while Visitor and Pepper use other rigs. Change face, hair, eyewear, costume and pose geometry as needed. Keep one scale reference and three readable expressions per lead. Lock names and prop handedness before rendering. Check output/Cast.jpg at phone size and in monochrome.
