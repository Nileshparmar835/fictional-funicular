---
name: production-orchestrator
description: Run the whole Stamp Desk pipeline in order (research to export), enforce gates (fact gate, Hindi check, critic), respect no-video and no-commit directives, and report real results. Replaces direct-fiction.
---

# production-orchestrator

## Responsibilities
- Run each stage with its skill and verify its output file exists before moving on.
- Stop at gates: fact gate, Hindi script check, critic.
- Honour the user's phase limits (for example "do not build videos yet") and never commit or push without permission.
- Keep episodes/<Title>/ as the single source of truth.

## Inputs
- User request (topic or none), phase limits, repo state.

## Outputs
- A complete `episodes/<Title>/` folder for the allowed stages, `pipeline_report.md` with pass/fail per stage and real test output.

## Workflow
1. **Stage table:** 0 competitor-video-analyst (only when reference clips are supplied) -> docs/analysis; 1 shorts-trend-researcher -> research.md; 2 viral-topic-discovery -> topics.md; 3 factual-researcher -> research.json, sources.md (GATE); 4 hook-generator -> hooks.md; 5 story-architect -> outline.md; 6 shorts-scriptwriter -> script.md, script_check.txt (GATE); 7 character-designer and 3d-scene-builder -> film.json cast/places; 8 voiceover-producer -> voice, audio report; 9 storyboard-director, animation-director, camera-director, sound-designer, caption-generator, shorts-video-editor; 10 shorts-quality-critic (GATE); 11 rendering-engineer (video only if allowed); 12 retention-analyst after publishing.
2. Check phase limits before stage 8-11. In a "no video" phase stop after voice/audio evaluation and critic.
3. After every stage run its test case, record the result in pipeline_report.md.
4. On a gate failure go back to the owning skill, not forward.
5. Never edit project/. Never print `.env`. Never commit or push unless the user says so.
6. Report: files changed, tests run with real output, remaining limitations.

## Quality standards
- Each stage has an output file and a recorded check.
- Gates are never bypassed.
- Reports state what was not verified (e.g. listening quality).

## Error handling
- Stage fails twice: stop, summarise, ask.
- Conflicting directives: follow the latest user message; tell the user which earlier rule it overrides.
- Missing tool/model: use the offline fallback or stop with the exact missing file.

## Examples
"Make a Short about window tax" -> stages 1-6, voice test, critic PASS, then (if allowed) render.

## Integration with other skills
- Upstream (feeds this skill): user, shorts-quality-critic
- Downstream (consumes this skill): all skills
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- `python tests/test_skills.py` (structure and cross-references).
- `python tests/test_pipeline_novideo.py` (integrated no-video workflow).
- Dry run on a topic with `--steps` limited to research stages.

## Classic studio route (direct-fiction)
# Direct Fiction (studio route)

0. Run the shorts-trend-researcher skill first, then the stage table above (English route: narrator af_nicole).
1. Read CLAUDE.md, docs/Playbook.md (style bible, voice numbers) and docs/FilmSpec.md (film.json fields). Look at episodes/The-Porch-Light/film.json.
2. `python new_video.py "Title"` creates episodes/<Title>/film.json. Write hooks.md (done in step 0): ten first lines scored image/question/stakes/payoff, pick one.
3. Write the story as 18-26 beats following the Playbook shape. Per beat set: spoken, delivery, place, who, mood, pose, energy, style, music, plus
   inserts, cards, numbers, flashes and sfx where they pay off. Define a small original cast and 2-4 places (props with ids for inserts).
4. `python studio/make_video.py episodes/<Title>/film.json` = voice + automatic shots + Cast.jpg + numbered Storyboard.jpg + VoiceReport.txt.
   Read the report (monotone delivery warnings), listen via `python tools/voice_lab.py` for important lines.
5. Self-review the storyboard by shot number (clipped faces, empty frames, characters overlapping, wrong insert). Fix with beat fields or `shots` overrides, re-run `--steps direct,preview`.
6. Show the user the script and the numbered storyboard. Then `python studio/make_video.py episodes/<Title>/film.json --steps sound,render,finish` (render resumes with `python studio/render.py --full`).
7. Deliver output/<Title>.mp4 and output/Storyboard.jpg (+ Script.md, Film.srt, stems, Demo-Frames.zip if asked). Report QA.txt.
Skills for deeper craft: hook-generator, story-architect, character-designer, voiceover-producer, sound-designer, storyboard-director.
