# Existing project audit (Phase 1) - 2026-12-09
Inspected: repo tree, git log/status, studio/*.py (797 lines), docs, all 19 skills, tests, setup.sh, CLAUDE.md. Nothing was changed or discarded.

## Current architecture
`film.json` -> `studio/make_video.py` -> voice (`voice.py` Kokoro, or `supertonic_voice.py` Supertonic 3) -> `autodirect.py` (shots, captions) -> `render.py` (Three.js toon 3D scenes in headless Chromium, ~0.3-0.7 s/frame) -> `soundkit.py` (NumPy music and effects) -> `finish.py` (FFmpeg H.264/AAC, QA: loudness, true peak, shot length). Characters, rooms and props are code primitives in `studio/stage/kit/`. `project/` is the hand-coded master film and is never edited.

## Existing capabilities (verified by running them this week)
- Data-driven film in one JSON; 7 episodes built (3 English, 2 Hindi, 2 variants). Latest: 51 s Hindi film, 40 shots, mean 1.29 s, -14.1 LUFS, -1.6 dBFS, full decode passed.
- Narration: Kokoro (EN, Hindi), Supertonic 3 (31 languages, installed and SHA256-verified), delivery presets, per-beat speed/pause, tag support (`<breath> <sigh> <laugh>`).
- Skills that are real (50+ lines): `viral-animated-script`, `supertonic-voice`, `supertonic-script-writing`. Tools: `supertonic_lint.py`, `supertonic_lab.py`, `voice_lab.py`, `hear_check.py`, `get_supertonic.py`.
- Captions: word-level, big, accent words, Devanagari supported. Camera: automatic cut plans with presets. Audio: ducked music, clue silence, foley keywords.

## Missing capabilities (vs the master directive)
| Gap | Notes |
|---|---|
| Fact verification and research sheet | The pipeline is built for fiction. No source log, no verification status, nothing that rejects an unverified claim. |
| Topic discovery engine and scoring | None. Topics come from a chat. |
| 100-point quality report | `finish.py` checks technical facts only (format, loudness, shot length). No story, visual, fact or editing score. |
| Retention / analytics loop | None. No YouTube Studio data is connected, and none can be assumed. |
| 1080x1920 output | 720x1280 is hard-coded in `engine.js`, `render.py` and an assert in `finish.py`. |
| Blender | Not installed (`which blender` empty). The directive's Blender engine is not available here. |
| Orchestrator, character bible, style guide, 3 hook options | Not present (hooks.md has 10 options, which is more than needed). |
| Real audio-based narration check | `hear_check.py` is English-only; Supertonic caption timing is estimated, not aligned. |

## Broken or incomplete
1. 15 of 19 skills are 8-line stubs (animate-actors, build-world, ...). They cannot honestly be counted as skills. The directive forbids empty skill files: these should be merged into real ones or rewritten, not duplicated.
2. `CLAUDE.md` conflicts with the new goals: default narrator af_nicole (the user rejected Nicole, asked for Michael), "no web research except trend step" (blocks fact-checking), "tense mystery" as the house style (the user now wants weird facts and humour, not horror).
3. `setup.sh` uses `project/requirements-tested.txt`, which has no `supertonic`; I installed it by hand into `.venv`. A fresh setup would fail on Supertonic films.
4. Only 2 tests (Supertonic helpers). No test covers the studio engine.
5. Uncommitted: props/rooms (`train` room), lint/skill edits, four episode folders, `tools/hindi_everyday.json`.
6. Repo weight: `.git` is 1.3 GB; `episodes/` is 7.4 GB on disk. Check what is tracked before adding more renders (GitHub rejects files over 100 MB; the 725 MB model is already split).
7. ElevenLabs: key exposed in chat earlier (the user should rotate it); the sandbox cannot reach the API and the connector's audio cannot be downloaded, so it cannot feed the build.

## Reusable
Everything in `studio/` (engine, kit, autodirect, soundkit, finish), `film.json` format, both voice engines and the lint/lab tools, the three real skills, `docs/Playbook.md` numbers (shot length, LUFS), the episode folders as templates.

## Technical risks
- Quality ceiling: figures are rounded primitives with a flap mouth. "Cinematic" is limited; clarity and speed are strong. Blender would raise the ceiling but cost a lot of build time and is unverified here.
- 1080x1920 is 2.25x the pixels: expect roughly 0.7-1.5 s/frame, so 25-50 minutes per 60 s film in this sandbox. Keep 720x1280 as draft and make 1080x1920 an opt-in final render.
- Fact content raises the bar: invented facts are the main publishing risk. Needs a hard gate.
- No sandbox access to YouTube video content or Studio analytics (see MarketResearch.md).

## Recommended improvements (ordered)
1. Keep the Three.js engine; add `render.width/height` config (default 720x1280, final 1080x1920) and make `finish.py` read it.
2. Add a fact-verification layer (research sheet JSON, status gate in `make_video.py`, lint that blocks `status != verified` on factual films).
3. Replace the 15 stubs with a small number of real, tested skills; add the missing directive modules as real skills, merging duplicates (see Roadmap.md).
4. Add a 100-point QA report that wraps the existing technical QA.
5. Update `CLAUDE.md`, `setup.sh` and requirements.
