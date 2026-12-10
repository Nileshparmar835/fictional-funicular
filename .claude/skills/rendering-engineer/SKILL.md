---
name: rendering-engineer
description: Render and export the film: Three.js in headless Chromium, FFmpeg encode (720x1280, 30 fps, H.264 crf 23, AAC), QA, frame archive. Only runs when the user has allowed video builds.
---

# rendering-engineer

## Responsibilities
- Run `--full` render and finish with QA (LUFS, peak, shot length).
- Keep render resumable and report real timings.
- Deliver MP4, numbered preview sheet and optional frame archive.

## Inputs
- Approved film.json, voice and sound outputs, explicit user permission to render.
- Playwright Chromium, FFmpeg.

## Outputs
- `output/<Title>.mp4`, `output/QA.txt`, `output/Storyboard.jpg`, optional Demo-Frames.zip.

## Workflow
1. Confirm the user allows rendering (a "no video" directive blocks this skill).
2. `python studio/make_video.py episodes/<T>/film.json --full` (or `--steps sound,render,finish`).
3. Read QA.txt: -14 LUFS, true peak <= -1.5 dBFS, mean shot length, duration.
4. Verify with `ffprobe`; check file plays and audio is present.
5. Archive frames only when asked; keep reference clips private.

## Quality standards
- Portrait 720x1280, 30 fps, H.264 crf 23 + AAC.
- QA numbers are copied from QA.txt, not estimated.
- Renders write to a temporary name and are renamed only after ffmpeg exits 0.

## Error handling
- Render crash: resume with `python studio/render.py --full`.
- Chromium missing: use the preinstalled Playwright, do not reinstall.
- Out of disk: delete caches, then resume.
- Fact gate blocks a factual film: go back to factual-researcher.

## Examples
`python studio/make_video.py episodes/The-Porch-Light/film.json --full` -> output/The-Porch-Light.mp4 + QA.txt.

## Integration with other skills
- Upstream (feeds this skill): shorts-video-editor, camera-director, sound-designer, voiceover-producer
- Downstream (consumes this skill): shorts-quality-critic
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- In no-video phases: run only `python studio/make_video.py <film.json> --steps voice` or verify that the fact gate stops an unverified factual film.
- With permission: ffprobe the MP4.
- Section check.

## Classic route (export-film, archive-frames)
# Export Film

Run python build.py after the preview and sound pass. For low memory set WORKERS=2. Inspect output/QA.txt for decode, frame count, drift and peak. Compare first, middle, last and fastest shots to the script and captions. Review the encoded audio for intelligibility. If clipping, revise sound.py and rerun. Keep SRT as an editing sidecar since the MP4 already has captions. Report measured duration, resolution and tested environments.

Archive: # Archive Frames

Preserve originals. For the nine supplied 30 fps clips use python archive.py only when rebuilding all packs in a clean copy. This writes CSV, JPEGs, contact sheets and ZIPs. For other rates adapt time calculations and browser first. Check file counts against ffprobe and run ZIP CRC checks. Keep Demo-Frames.zip separate from the master ZIP. Save story, cast, timeline, editable code, audio stems, script, contact sheet and final movie together. Keep reference clips for private review only.
