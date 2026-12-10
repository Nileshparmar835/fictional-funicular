# Playbook - how to make a video like "The Number Above My Brother"

Master example: `project/` (output/Brother.mp4, output/Storyboard.jpg, story.json, plan.py, stage/shots.js, sound.py).
Everything below is distilled from how that film was made. Follow it for every new title.

## 0. Quick start (studio route, no JavaScript)
```sh
./setup.sh                                   # once: venv, pinned packages, Chromium
python new_video.py "The Last Ticket"        # creates episodes/The-Last-Ticket/film.json
# run the shorts-trend-researcher skill: trend research -> research.md, hooks.md, script (narrator af_nicole); then fill film.json (cast, places, beats; see docs/FilmSpec.md and episodes/The-Porch-Light/film.json)
python studio/make_video.py episodes/The-Last-Ticket/film.json          # voice + automatic shots + Cast.jpg + numbered Storyboard.jpg (about 2 min)
python studio/make_video.py episodes/The-Last-Ticket/film.json --full   # sound, every frame (~0.45 s each), encode, QA (about 20 min)
```
If the render is interrupted, `python studio/render.py --full` (run in the episode folder) resumes where it stopped, then
`python studio/make_video.py <film.json> --steps finish`.
Outputs: `output/<Title>.mp4`, `Storyboard.jpg`, `Cast.jpg`, `Script.md`, `Film.srt`, stems, `VoiceReport.txt`, `QA.txt`, `Demo-Frames.zip`.
`python new_video.py "Title" --classic` copies the hand-coded master pipeline instead (project/), for films that need custom 3D code.

## 1. What the video is
- 55-75 s, portrait 720x1280, 30 fps, one first-person male narrator (Kokoro am_michael) telling a mystery/twist with
  a sibling/family/friend heart. 20-28 narration beats, 45-60 shots (average 1.0-1.5 s per shot), cut on words.
- Look: flat expressive figures made of rounded 3D primitives with toon shading and inverted-hull ink outlines, dimensional
  rooms with painted canvas textures, soft shadows, bloom, depth of field, warm/cool grade, vignette. Big rounded
  Open Sans ExtraBold captions (1-3 words per group, accent colour on the key words) low on screen, lifted for close-ups.
- No on-screen "fiction" label. No dialogue lip sync: the narrator reports speech ("A big one, he said.").

## 2. Story shape (copy this skeleton)
1. **Line 1 = a visual question** that is already odd at second 0 ("At midnight, everyone on Earth got a number over their
   head."). Score ten first lines 0-3 on image/question/stakes/payoff and pick the best (hooks.md).
2. **Personal stakes within 5 s**: a named loved one is affected ("My little brother Pip got a one.").
3. **A rule with a hidden clause** the audience can test ("You couldn't see your own. Not even in a mirror.").
4. **A false answer** that the world believes (the news says "days left"), and a comic frantic response (childproofing).
5. **Midpoint relief that is wrong** ("Pip was fine. His one didn't even move.").
6. **Independent proof** from a third party (Mrs Vale lost in the storm; exactly six people go out).
7. **The clue sentence is short and plain** ("It was never days." / "It was how many people would come looking for you.")
   and the music is silent under it.
8. **The turn lands on the narrator** ("Pip's one was me." then his own number: "Zero." with a long pause).
9. **A plant paid off**: the Tuesday door sign the audience saw earlier; Leo's own cruel rule explains his zero.
10. **Repair + final visual consequence** (he apologises, plays hide-and-seek, Pip finds him, the 0 becomes 1 as the wardrobe
    opens). Last narration line is warm and simple, then a 2 s image-only hold.
Plant every payoff visually before the narrator explains it. Keep names short. One idea per line.

Also write a cause-and-effect list in BRIEF.md (6-9 numbered steps) and a continuity rule (e.g. door sign visible in
every bedroom shot). Other topics should keep this shape: an impossible rule, a ticking deadline, a misread clue,
a person-to-person truth, a visual last beat.

## 3. Pipeline (in order; fix upstream layers when a later one fails)
hooks -> brief -> script (story.json) -> cast.json -> **voice audition + freeze** -> rig/sets/props -> shots + plan.py ->
test frames -> numbered storyboard -> self-review table (Review.md) -> sound -> full render -> encode -> verify -> deliver.
- Freeze narration BEFORE animation: shots are cut against words.json times.
- `python render3d.py --times 12.5,20 --out output/probe.jpg` renders probe frames at story times; `--cast` makes the cast
  sheet; `--storyboard` makes the numbered 8-column board; `--shots 35,36` repairs specific shots.
- Review by shot number. Typical defects found in the master and how they were fixed (see project/Review.md): clipped faces
  or props -> wider framing/lens; captions covering faces -> per-shot caption lift; detached limbs -> re-anchor; blown-out
  lights -> clamp falloff / softer light; characters leaving frame -> shorter camera moves. Re-check after every repair.
- After the full render, scrub every 10th frame and each cut boundary for clipping. One clipped shot was only found in the
  finished MP4 - re-render that shot's frames and re-encode.

## 4. Expressive voice recipe (Kokoro, am_michael, local)
The voice sounds alive because of *authoring*, not effects: short lines, per-line speed, per-line pauses, and punctuation.
voice.py renders each `story.json` row separately, joins them with the row's `pause`, and time-stamps every word for captions.

| Line job | speed | pause after (s) | Examples from the master |
|---|---|---|---|
| Hook / momentum / comic list | 1.10-1.15 | 0.14-0.20 | hook 1.10/0.16; toaster list 1.15/0.18 |
| Ordinary storytelling | 1.04-1.08 | 0.20-0.30 | pip 1.04/0.30; save 1.08/0.22 |
| Setup of a reveal, quiet beat | 1.00-1.04 | 0.30-0.42 | six 1.04/0.42; never 1.00/0.30 |
| Confession / emotional hit | 0.95-0.98 | 0.50-0.55 | me 0.98/0.50; zero 0.95/0.55 |
| Dark, held moment | 1.00 | 0.55 | dark 1.00/0.55 |
| Last line | 0.98 | 2.1 (image hold) | found 0.98/2.10 |

Rules that make it expressive:
- One sentence = one idea; 3-14 words. Chains of 3 short sentences ("I unplugged the toaster. I hid the scissors. I wrapped
  him in every pillow we owned.") are read at the fastest speed. A single word line ("Zero.") is the slowest.
- Punctuation shapes stress: a full stop gives a hard drop, a comma a breath, "?" a lift, an unfinished-sounding comma before
  "and" a push. Reported speech with tags works better than quotes: "What's mine? I asked. A big one, he said."
- Spell numbers and names the way they should sound ("Missus Vale", "six", "Zero."). Check phonemes if a name is odd
  (`build-history/phon.py` lists lines whose caption words and phoneme groups differ; add `labels` to story.json rows).
- Slow down *before* a reversal, speed up *into* a chase. Never keep one speed for three lines in a row.
- Tokens per row must stay under 500; split at a natural breath.
- Audition every important line at two speeds: `python tools/voice_lab.py story.json --id zero --speeds 0.95 1.0 1.08`
  (or pass raw text). Pick by ear: clipped endings and swallowed names mean reword, not just re-speed.
- After the voice step run `python tools/hear_check.py film.json` (offline PocketSphinx): beats below 45% recognised have mangled names or swallowed words. It cannot judge expressiveness; ask the user to listen.
- Normalise narration to peak 0.86; the mix ducks music under speech. Do not pitch-shift or clone voices. Do not claim a clone.

## 5. Sound
- Everything synthesised in NumPy with a fixed seed (sound.py): one short music cue per story section (low drone and glass
  pulses; comic pizzicato; storm rise; warm resolve; single ticking note), effects authored against the cut times, room tone,
  small-room reverb, sidechain-style ducking under speech, high-pass at 70 Hz.
- **Music is gated to zero through the key clue sentence** (master: 35.35-39.80 s) so the viewer hears only voice, heartbeat
  and soft notes. Mark that window in sound.py.
- Final mix: loudnorm I=-14 LUFS, TP -1.8, then trim gap under a limiter; master measured -14.0 LUFS, true peak -3.1 dBFS.

## 6. Encode and QA
FFmpeg H.264 crf 23, preset medium, tune film, yuv420p, BT.709 tv range, AAC 192k 48 kHz, faststart. verify.py checks the stream
(720x1280, 30/1, h264/aac), a full decode, audio/video length match <0.06 s, frame-archive CRC and writes output/QA.txt.
Deliver the MP4 and the numbered preview sheet; the frame archive is optional. Report the real measured results.

## 7. Technical notes and gotchas
- Renderer: stage/engine.js + lib.js (Three.js r170, toon + outline helpers), playwright Chromium with software WebGL
  (`--use-gl=egl --enable-unsafe-swiftshader`), ~0.6 s/frame, deterministic frame times via `window.shoot(t)`.
- Characters live in stage/rig.js, rooms/props in stage/sets.js, camera/shot choreography in stage/shots.js
  (camera helper `cam(p0,t0,p1,t1,u,{fov})`), numbers/captions/pills drawn in 2D over the 3D frame.
- Use Python 3.13 (3.12 also fine), FFmpeg 6+, packages from project/requirements-tested.txt. No internet is needed to render.
- If a request is only "ideas" or "script", do not render. Otherwise always finish the whole film.
- Reference videos (project/refs) are study material for pacing/camera only; never copy their stories, voices or frames.

## Hindi (and other Devanagari) films
- Set `"narrator": {"voice": "hf_alpha", "lang": "hi", "name": "..."}` in film.json and write `spoken`/`caption` in Devanagari. The danda `।` and `.?!` both end a sentence.
- Captions fall back to Noto Sans Devanagari ExtraBold (studio/stage/fonts, OFL licence included) for Devanagari glyphs; the sheet labels in render.py do the same.
- Spell numbers out in words, and mind verb gender: a female narrator (hf_*) says `रहती हूँ`, a male one (hm_*) says `रहता हूँ`. Keep quoted characters' lines gender-neutral or give the beat its own `voice`.
- Roman letters in speech: write the letter's Hindi name in `spoken` (`आर`) and the Latin glyph in `caption` (`R`).
- Kokoro Hindi voices are lower grade than English ones and cannot be auditioned by the agent: `python tools/voice_lab.py "..." --voice hf_alpha --lang hi`. tools/hear_check.py is English-only.
