---
name: direct-fiction
description: Make an entire original animated short from a title or premise, in the style of "The Number Above My Brother" (project/).
---

# Direct Fiction

1. Read CLAUDE.md and docs/Playbook.md (style bible and exact numbers). project/ is the master example; never edit it.
2. Scaffold: `python new_video.py "Title"` and work in `episodes/<Title>/`.
3. Write hooks.md (10 first lines scored image/question/stakes/payoff, pick one), BRIEF.md (audience, image, tension,
   tone, narrator, cause-and-effect list, final visual consequence) and cast.json.
4. Write story.json (20-28 beats) following the Playbook's story shape, then audition the voice with tools/voice_lab.py
   and perform-kokoro. Freeze the performance (`python build.py --voice --reset-edit`).
5. Write stage/rig.js (new characters), stage/sets.js (new rooms/props), stage/shots.js (about 1.0-1.5 s per shot, 45-60 shots),
   plan.py (CUTS/NAMES from words.json) and sound.py (new music, effects; gate music over the key clue).
6. Test frames (`python render3d.py --times ...`, `--cast`, `--storyboard`), repair by shot number, log fixes in Review.md.
7. Show the director the script, cast and numbered storyboard; if autonomous, continue after self-review.
8. `python build.py` (full render, mix, encode, frame archive, verify). Deliver MP4 + preview sheet, plus extras if asked.
Follow review-references, pitch-hooks, write-fiction, cast-story, perform-kokoro, build-world, paint-surfaces,
animate-actors, light-scenes, direct-camera, grade-color, review-cut, score-fiction, export-film and archive-frames.
