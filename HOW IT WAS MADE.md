# How it was made

## Your requests, in order
1. "https://github.com/Nileshparmar835/ubiquitous , /direct-fiction The Elevator That Skipped Tomorrow. Make an original
   English mystery with a new cast. Choose the duration from the story. Show the script and numbered storyboard first,
   then self-review, repair and finish the MP4, stems and frame archive. Use only local rendering and Kokoro. , just
   provide mp4 video and preview sheet in between build , refer the refs folder and create same videos follow instructions"
2. Requests for more engaging fictional topics.
3. "3, don't write friction in videos": topic 3, The Number Above My Brother. "Friction" was read as "fiction", so no
   fiction label or disclaimer appears on screen.
4. A complete zip of the project.

## Steps for this film
1. Made a sibling episode with new_episode.py from the template, following project/CLAUDE.md.
2. Brought over the Three.js renderer written for the elevator episode (it replaced the template's 2D renderer).
3. Hooks, brief, cast and script (hooks.md, BRIEF.md, cast.json, story.json).
4. Narration with local Kokoro, voice am_michael (voice.py). Word timings drive captions and cuts.
5. New characters (stage/rig.js), sets and props (stage/sets.js), 54 shots (stage/shots.js), cut list (plan.py).
6. Test frames first, repairs by shot, then the numbered storyboard (render3d.py --times / --storyboard).
7. New music and effects synthesized in code, music silent from 35.35 s to 39.80 s (sound.py).
8. Full render, encode, frame archive and checks (render3d.py --full, finish.py, verify.py).
9. One clipped shot found in the finished video was rendered again and the video re-encoded.

Many edits during the build were applied directly to the files, so the final source in project/ is the record of them.

## Tools
Kokoro INT8 model and voices (project/models, Apache 2.0 licence included), Three.js (project/viewer, licence included),
Open Sans (project/assets, licence included), headless Chromium through Playwright, Pillow, NumPy, SciPy, FFmpeg.
No metered APIs. The coding was done by Claude; Claude's own built-in instructions are not project files and are not
included here.
