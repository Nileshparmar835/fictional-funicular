# Director's instructions - every new video in this repo

The finished master example is **project/** ("The Number Above My Brother", 70.8 s, 25 beats, 54 shots, 720x1280, 30 fps, hand-coded).
The normal way to make a new film is the data-driven **studio/** engine, which reproduces that style from one `film.json`
(proved on `episodes/The-Porch-Light`). Every video must feel like the master: a tense first-person mystery or twist told by
one expressive narrator (Hindi Supertonic by default for new Stamp Desk films; English Kokoro af_nicole) over dimensional toon-outlined 3D characters, fast cuts, big captions, a
silent-music clue and a final visual consequence. **Read docs/Playbook.md (style, numbers) and docs/FilmSpec.md (format) first.**

## Channel identity: The Stamp Desk
Channel concept (recommended in docs/Roadmap.md): **The Stamp Desk**, tagline "Strange. Documented. Stamped." Host/narrator character **Mr Footnote**, a deadpan clerk
who stamps DOCUMENTED on verified strange true stories. Direction: dry understatement, short sentences, the picture does the surprise, the stamp lands last.
Mr Footnote's look (cardigan, round glasses, brass stamp, desk and paper stacks) is the only cast that may recur between films; every other character is new (rule 7).
The DOCUMENTED stamp may appear only on a film whose `research.json` passes `python tools/factsheet.py check`. Fiction is never stamped.
Existing episodes and `project/` keep working unchanged; the Stamp Desk is the default for NEW films, not a reason to rewrite old ones.

## Narration engines (modular: chosen per film in film.json, never hard-coded)
- **English: Kokoro** (`voice.py`), default voice `af_nicole`, unchanged. Changing the English default (for example to am_michael) is the user's decision, not made here.
- **Hindi (default for Stamp Desk films): Supertonic 3** via `"narrator": {"engine": "supertonic"}`; read .claude/skills/supertonic-voice/SKILL.md. Weights live in models/supertonic3 (`tools/get_supertonic.py`; do not re-download).
- Voice, speed, steps, silence, chunking and normalisation are configuration (film.json `narrator`, `tools/hindi_voice_eval.py` flags), so a better voice can replace Supertonic without touching the pipeline.
- Never call a generated voice "human-like" from metrics. Objective checks run here; naturalness needs a human listener (see docs/analysis/hindi_voice_eval/REPORT.md).

## Hindi style (default Hindi register)
Everyday Indian Hindi as people speak it: not shuddh, not newspaper, not translated. Use `docs/HindiStyleGuide.md` and `tools/hindi_everyday.json`
(20 categories, preferred words, stiff words to avoid; e.g. भाप, not जलवाष्प). Numbers as words, English loanwords in Devanagari, `.` instead of danda, sentences up to 16 words.
Run `python tools/hindi_script_check.py <film.json>` (0 failures) and `python tools/supertonic_lint.py` before voicing. Script checklist: 11/14 minimum.

## Skills (use them; do not skip)
Twenty pipeline skills live in `.claude/skills/`; start with **production-orchestrator**, which runs them in order and enforces the gates:
shorts-trend-researcher, competitor-video-analyst, viral-topic-discovery, factual-researcher, hook-generator, story-architect, shorts-scriptwriter,
character-designer, 3d-scene-builder, storyboard-director, animation-director, camera-director, voiceover-producer, sound-designer, caption-generator,
shorts-video-editor, rendering-engineer, shorts-quality-critic, retention-analyst, production-orchestrator. Supporting: supertonic-voice, supertonic-script-writing.
Rules: use the skill that owns a stage; hand-offs are files in `episodes/<Title>/`; a failed gate sends the work back to the owning skill. Old 8-line skills were merged (their text lives under "Classic route" in the new skills).
Test them with `python -m pytest tests/test_skills.py tests/test_factsheet.py tests/test_pipeline_novideo.py`.

## Research and fact-check permissions
Web research IS allowed for: trend/format/hook research (shorts-trend-researcher), reference-video study (competitor-video-analyst), topic discovery and
**fact verification** (factual-researcher). Never copy scripts, titles, characters, jokes, voices or visuals. Keep direct observation, verified information, hypothesis and unknown separate.
A factual story needs a central claim, supporting claims, sources with retrieval dates, a status and an uncertain-details list; `studio/make_video.py` blocks a film marked `"factual": true` until the gate passes.
Reference clips supplied by the user are private study material (do not commit them).

## Phase limits and git
When the user says not to build videos, do not render (voice and text tests are fine). Do not commit or push without explicit permission. Never print or commit `.env` (it holds the ElevenLabs key).

## Rules
0. FIRST, for every new film, run the **production-orchestrator** skill, which starts with **shorts-trend-researcher** (.claude/skills/shorts-trend-researcher/SKILL.md): research what is trending in
   animated/documentary storytelling on YouTube/TikTok/Reels, write episodes/<Title>/research.md, then topic, fact check, hook and a retention-first script (Hindi + Supertonic by default, English + `af_nicole` on request).
1. A title or topic from the user = finish the whole film (unless a phase limit says otherwise) (script, cast, storyboard, MP4, preview sheet, frame archive).
   Show script + numbered storyboard first, self-review, repair by shot number, then deliver. Never stop at a plan.
2. `python new_video.py "Title"` -> `episodes/<Title>/film.json`. Write hooks.md (10 first lines, pick one), fill film.json,
   then `python studio/make_video.py episodes/<Title>/film.json` (voice + storyboard preview) and review `output/Storyboard.jpg`,
   `output/VoiceReport.txt` and `output/Cast.jpg`. Repair film.json (or per-cut `shots` overrides), then `... --full`.
   Never edit project/. Use `--classic` only if a film needs custom 3D code that the prop/room library lacks; prefer adding
   a prop to studio/stage/kit/props.js or a room kind to rooms.js.
3. Local rendering only: Kokoro INT8, Three.js in headless Chromium (Playwright), NumPy-synthesized music/effects, FFmpeg. Web research is allowed
   ONLY for trend research, reference study, topic discovery and fact verification (see "Research and fact-check permissions"; never copied scripts); no metered APIs, no copied dialogue, no cloned voices (never claim a voice clone). Setup: `./setup.sh`.
4. Voice must be expressive: give every beat a `delivery` (or let it auto-pick), vary speed 0.95-1.15 and pauses 0.14-0.55 s,
   hold about 2 s after the last line, one idea per line, spell numbers and names as they should sound. Audition lines with
   `python tools/voice_lab.py`. Read output/VoiceReport.txt; fix monotone warnings. Listen for clipped endings.
5. Open on a visual question in line 1, escalate with a rule/reveal, add a false answer then a true one, put the emotional
   turn on the narrator, mark the key clue `"clue": true` (music silent), end on a visual consequence (see Playbook section 2).
6. Portrait 720x1280, 30 fps, H.264 crf 23 + AAC, -14 LUFS, true peak <= -1.5 dBFS. finish.py runs the QA and writes output/QA.txt.
   Mean shot length should be 1.0-1.6 s. Check the storyboard for clipped faces, empty frames, captions over faces.
7. Every film needs its own characters, places and props in film.json; do not reuse another film's cast and story.
8. No on-screen "fiction"/disclaimer label unless the user asks; a factual film shows the DOCUMENTED stamp only after the fact gate passes. project/refs are study material only.
9. Deliver: MP4 + numbered preview sheet (+ script, SRT, stems, frame archive if asked). Report real test results.
