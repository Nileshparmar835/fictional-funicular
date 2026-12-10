---
name: 3d-scene-builder
description: Build the toon-outlined 3D places for a film from the room and prop library (or add a new prop or room kind), including blocking, light and surface choices.
---

# 3d-scene-builder

## Responsibilities
- Pick or define 2-4 places in film.json (room kind, props, palette).
- Add missing props to studio/stage/kit/props.js and room kinds to rooms.js instead of using the classic Python route.
- Set light and surface mood so the actor is sharper than the background and clues contrast.

## Inputs
- Outline places, cast, props list; docs/FilmSpec.md; the existing kit.

## Outputs
- `film.json` `places`, any new prop/room code, a one-frame test render only when video is allowed.

## Workflow
1. List places and the props each beat needs.
2. Reuse library rooms; add a prop or room only when nothing fits (follow the pattern of the `train` room).
3. Set palette: dominant light source, warm vs cold per mood.
4. Check the prop sits on a surface (no floating), seeded randomness only.
5. Hand to camera-director and storyboard-director.

## Quality standards
- Hard outline on actors, quieter silhouette behind them.
- No seams or mirrored lettering in close shots.
- New code does not change existing episodes (run the Porch Light preview if video is allowed).

## Error handling
- Library change breaks an old film: revert and add a new kind instead.
- Headless render fails: check Playwright Chromium and `studio/render.py` output.

## Examples
New prop `stamp_desk` in props.js with ids `stamp`, `inkpad`; place `office` uses it in beat 12.

## Integration with other skills
- Upstream (feeds this skill): character-designer, story-architect
- Downstream (consumes this skill): camera-director, animation-director, rendering-engineer
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- `node --check studio/stage/kit/props.js` passes after edits.
- `python studio/make_video.py <film.json> --steps direct` runs for a film that uses a new prop (needs no render).
- Section check.

## Classic route (build-world, light-scenes, paint-surfaces)
# Build World

Sketch a floor plan and set floor Y to zero. In world.py add a Set branch, use floor, wall, side and box to place the architecture and Q for special surfaces. Place one foreground edge, a clear midground for faces and a receding background. Test three viewpoints. Keep projected feet glued to their shadows. Add the ID to sets.py and viewer/index.html to inspect a new space. Run python sets.py and review scale. Draw only the visible sides required by the chosen camera paths.

Light: # Light Scenes

Choose the dominant source for each location. Assign darker side faces, a contact shadow and motivated window or lamp highlights. In film.py scene() project lights from world coordinates. Keep the actor sharper than the far wall. Test the brightest flash and darkest face for legibility. Move light with its source and keep flash transients brief. Correct any floating props or shadow directions before adding color.

Surfaces: # Paint Surfaces

In world.py surface() design repeatable wood, masonry, tiles or signage at the scale of the set. Use seeded randomness and restrained grain. Match UV repeat to real dimensions. Reserve contrast for figures and clues. Compare a wide and a close render for seams or mirrored lettering. Adjust shade and saturation at the source before grading. Keep hard outlines on the actor and a quieter silhouette behind it.
