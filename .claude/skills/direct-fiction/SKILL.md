---
name: direct-fiction
description: Make an entire original animated short from a title or premise in the style of "The Number Above My Brother", using the data-driven studio engine (film.json).
---

# Direct Fiction (studio route)

0. Run the viral-animated-script skill first: trend research, research.md, hooks.md, retention-first script (narrator af_nicole).
1. Read CLAUDE.md, docs/Playbook.md (style bible, voice numbers) and docs/FilmSpec.md (film.json fields). Look at episodes/The-Porch-Light/film.json.
2. `python new_video.py "Title"` creates episodes/<Title>/film.json. Write hooks.md (done in step 0): ten first lines scored image/question/stakes/payoff, pick one.
3. Write the story as 18-26 beats following the Playbook shape. Per beat set: spoken, delivery, place, who, mood, pose, energy, style, music, plus
   inserts, cards, numbers, flashes and sfx where they pay off. Define a small original cast and 2-4 places (props with ids for inserts).
4. `python studio/make_video.py episodes/<Title>/film.json` = voice + automatic shots + Cast.jpg + numbered Storyboard.jpg + VoiceReport.txt.
   Read the report (monotone delivery warnings), listen via `python tools/voice_lab.py` for important lines.
5. Self-review the storyboard by shot number (clipped faces, empty frames, characters overlapping, wrong insert). Fix with beat fields or `shots` overrides, re-run `--steps direct,preview`.
6. Show the user the script and the numbered storyboard. Then `python studio/make_video.py episodes/<Title>/film.json --steps sound,render,finish` (render resumes with `python studio/render.py --full`).
7. Deliver output/<Title>.mp4 and output/Storyboard.jpg (+ Script.md, Film.srt, stems, Demo-Frames.zip if asked). Report QA.txt.
Skills for deeper craft: pitch-hooks, write-fiction, cast-story, perform-kokoro, score-fiction, review-cut.
