# Implementation roadmap and file-change list

## Design decisions
- Keep the Three.js toon engine (works, tested, fast). Blender is not installed here; add it only if you want a higher visual ceiling and accept unverified setup. Output size becomes configurable (`render.width/height`).
- 20 skill modules are built as **real** skills; where the directive's modules overlap, one skill covers them with sections (no empty files). Existing 8-line stubs are merged into these or deleted in the same change.
- Fact gate: a factual film cannot render unless `research.json` has every claim with 2 sources and status `verified`. Fiction films are labelled and cannot be stamped.
- No auto-upload. Keys only via env vars (`.env` is git-ignored).

## Skill plan (name -> what it is made of)
| Directive module | Becomes |
|---|---|
| shorts-trend-researcher, competitor-video-analyst | `shorts-research` (extends viral-animated-script; needs your video links for competitor analysis) |
| viral-topic-discovery, factual-researcher | `topic-and-facts` + `tools/factsheet.py` (research.json schema and gate) |
| shorts-scriptwriter, hook-generator, story-architect | `shorts-script` (3 hooks, structure A-E, merges viral-animated-script and write-fiction/pitch-hooks) |
| storyboard-director, camera-director, animation-director | `storyboard-direct` (merges direct-camera, animate-actors, review-cut) |
| character-designer, 3d-scene-builder | `character-and-world` (Mr Footnote bible; merges cast-story, build-world, paint-surfaces, light-scenes) |
| voiceover-producer | existing supertonic-voice, supertonic-script-writing, perform-kokoro (merged) |
| sound-designer, caption-generator, shorts-video-editor | `sound-captions-edit` (merges score-fiction, grade-color) |
| rendering-engineer | `render-export` (merges export-film, archive-frames; adds 1080x1920) |
| shorts-quality-critic | `shorts-qa` + `tools/qa_report.py` (100-point score, minimum 85) |
| retention-analyst | `retention-analyst` + `tools/analytics_import.py` (reads YouTube Studio CSV exports) |
| production-orchestrator | `shorts-orchestrator` + `tools/shorts_make.py` (topic id -> finished MP4) |

## Phases
| Phase | Status | Deliverable |
|---|---|---|
| 1 Audit | done | docs/ProjectAudit.md |
| 2 Market research | done, with gap: no first-hand Ricks Clips video analysis | docs/MarketResearch.md |
| 3 Strategy and identity | proposed in MarketResearch.md; needs your approval | channel bible, Mr Footnote character in film.json cast, style guide |
| 4 Skill architecture | not started | the real skills above; stubs removed |
| 5 Script and research pipeline | not started | research.json schema, fact gate, 30 verified topics, ranked top 10 |
| 6 Storyboard and 3D | not started | Mr Footnote props (stamp, ledger, desk), reusable places, numbered storyboard with all directive fields |
| 7 Audio and editing | partly exists | stamp sound, caption safe-margin check, per-scene SFX list |
| 8 QA | partly exists (technical only) | 100-point report |
| 9 Integration | not started | one-command orchestrator, no upload |
| 10 Three pilots | not started | three original Shorts scored by the QA report |

## Files that need changes
- `CLAUDE.md` (narrator default, allow fact research, new house style) - **needs your OK**, it is the repo's standing rule.
- `studio/stage/engine.js`, `studio/render.py`, `studio/finish.py` (configurable size; remove the 720x1280 assert).
- `studio/make_video.py` (fact gate, orchestrator hooks), `studio/film.template.json` (research and stamp fields).
- `studio/stage/kit/props.js` (stamp, ledger), `studio/soundkit.py` (stamp thunk).
- `setup.sh` and `project/requirements-tested.txt` (add `supertonic`).
- New: `tools/factsheet.py`, `tools/qa_report.py`, `tools/analytics_import.py`, `tools/shorts_make.py`, skills above, tests for each.
- Remove after merging: the 15 stub skills.

## What I need from you
1. Approve the concept (The Stamp Desk / Mr Footnote) or pick another.
2. 15-20 Ricks Clips (or similar) video links with transcripts or recordings, if you want the competitor analysis done honestly.
3. OK to edit `CLAUDE.md` (narrator Michael vs Nicole; fact research allowed).
4. Whether 1080x1920 final renders (about 25-50 min each here) are acceptable.
