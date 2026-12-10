---
name: storyboard-director
description: Convert the script into a numbered shot list, generate the preview sheet, review it shot by shot and repair via beat fields or per-cut shot overrides. Mean shot length 1.0-1.6 s.
---

# storyboard-director

## Responsibilities
- Run the studio preview (voice + autodirect + Storyboard.jpg + Cast.jpg + VoiceReport.txt).
- Review every numbered shot: clipped faces, empty frames, caption over faces, wrong insert, overlapping characters.
- Translate each note into a film.json repair, never a hand edit of rendered output.

## Inputs
- film.json with beats, cast, places; script.md; outline.md.
- `python studio/make_video.py episodes/<T>/film.json` outputs.

## Outputs
- `output/Storyboard.jpg` (numbered), `output/Cast.jpg`, `output/VoiceReport.txt`, `episodes/<T>/storyboard_review.md` (shot number -> problem -> fix).

## Workflow
1. Run the preview. Read VoiceReport.txt for monotone delivery and clipped endings.
2. Open Storyboard.jpg; list problems by shot number.
3. Fix with beat fields (place, who, pose, energy, inserts) or `shots` overrides; re-run `--steps direct,preview`.
4. Check mean shot length 1.0-1.6 s; split long shots with inserts.
5. Show script plus numbered storyboard to the user before the full render (CLAUDE.md rule 1).

## Quality standards
- No clipped faces, no empty frames, caption not over a face.
- Every claim beat has a picture that shows the fact (not just a person talking).
- Fixes are recorded by shot number.

## Error handling
- Prop missing from the library: add to studio/stage/kit/props.js or rooms.js, do not hack in the output.
- Voice duration changed after a script fix: re-run the voice step then direct.
- Preview step forbidden by the user (no-video phases): write the shot list in storyboard_review.md only.

## Examples
Shot 17: caption covers face -> set beat 9 `style: "low"`; re-run preview. Shot 31: empty frame -> add insert `stamp`.

## Integration with other skills
- Upstream (feeds this skill): shorts-scriptwriter, voiceover-producer, character-designer
- Downstream (consumes this skill): camera-director, animation-director, shorts-quality-critic
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- In no-video phases: produce a shot table for the outline with numbered rows and a pass/fail column.
- With video allowed: run make_video on the Porch Light film and check Storyboard.jpg exists.
- Section check.

## Classic route (review-cut)
# Review Cut

Run python build.py --preview --sets. Show output/Script.md, Cast.jpg and Storyboard.jpg. The sheet reads left to right in rows of eight. For a circled issue find the one-based number, subtract one for the code branch and use clock(cuts[i]) to seek. Run python inspect_shot.py NUMBER. Identify the layer responsible and change the smallest relevant unit. Re-render the strip and adjacent shots. Track old issue, fix and validation in Review.md. Check every shot even without feedback.
