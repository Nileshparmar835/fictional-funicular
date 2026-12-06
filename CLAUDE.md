# Director's instructions - every new video in this repo

The master example is **project/** ("The Number Above My Brother", 70.8 s, 25 narration beats, 54 shots, 720x1280, 30 fps).
Every future video must be made the same way and feel like it: a tense first-person mystery or twist told by one
expressive English male Kokoro narrator over dimensional Three.js toon-outlined characters, fast cuts, big captions and a
final visual consequence. **Read docs/Playbook.md before doing anything.** It holds the exact recipe and numbers.

## Rules
1. A title or topic from the user = finish the whole film (script, cast, storyboard, MP4, preview sheet, frame archive).
   Show script + numbered storyboard first, self-review, repair, then deliver. Never stop at a plan.
2. Scaffold with `python new_video.py "Title"` -> `episodes/<Title>/`. Work only inside that folder. Never edit project/.
3. Local only: Kokoro INT8 (am_michael), Three.js in headless Chromium (Playwright), NumPy-synthesized music/effects,
   FFmpeg. No web research, no metered APIs, no copied dialogue, no cloned voices (never claim a voice clone).
4. Voice must be expressive: follow "Expressive voice recipe" in docs/Playbook.md (per-line speed 0.95-1.15, pauses
   0.14-0.55 s, 2.1 s hold on the last line, short lines, punctuation-driven stress). Audition lines with
   `python tools/voice_lab.py` before freezing the script. Listen for clipped endings and mangled names.
5. Write new characters, sets, props and blocking in code (stage/rig.js, sets.js, shots.js, plan.py, sound.py). Changing
   only the narration is not a new video.
6. Open on a visual question in line 1, escalate with a rule/reveal, add a false answer then a true one, put the emotional
   turn on the narrator, keep music silent through the key clue, end on a visual consequence (see Playbook).
7. Portrait 720x1280, 30 fps, H.264 crf 23 + AAC, -14 LUFS, true peak <= -1.5 dBFS. Run verify.py. Check preview sheet
   frames for clipped faces/props/captions and repair by shot number before the full render.
8. No on-screen "fiction"/disclaimer label unless the user asks. Use the user's reference videos (project/refs) only as
   study material; never publish or redistribute them as your own.
9. Deliver: MP4 + numbered preview sheet (+ script, SRT, stems, frame archive if asked). Report real test results.
