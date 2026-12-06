# Flash Studio • The Elevator That Skipped Tomorrow

Play output/Elevator.mp4. Rebuild with `python build.py` (add `--voice` after editing story.json). This episode renders
stage/*.js with the bundled Three.js module in local headless Chromium (software WebGL) through Playwright; install
requirements.txt and run `playwright install chromium` once on a new machine. Narration is local Kokoro, sound is
synthesized by sound.py. Review notes are in Review.md. The text below this episode note described the master film.

---

# Flash Studio
## The Camera That Photographed the Future

Play **output/Camera.mp4** first. The movie, contact sheet, script, cast, word times, SRT, sound effects, music, narration and mix are included. No installation is needed for playback. Captions are already in the picture.

## Make a different film in Claude Code

Open the extracted Flash directory as the project, including its hidden .claude folder. Start Claude Code there and paste this example.

> /direct-fiction The Elevator That Skipped Tomorrow. Make an original English mystery with a new cast. Choose the duration from the story. Show the script and numbered storyboard first, then self-review, repair and finish the MP4, stems and frame archive. Use only local rendering and Kokoro.

The 16 project skills live under .claude/skills and are coordinated by CLAUDE.md. If slash commands are unavailable ask the assistant to read CLAUDE.md and follow the local skill files. A coding assistant must adapt each story's art and choreography. The bundled render command rebuilds the authored film. It cannot turn a changed title into a new animation by itself. Running the media pipeline needs no subscription or paid API. Claude access is separate and may have a usage cost. You can also use the files manually or with another coding assistant.

## Local setup

Use 64-bit Python 3.12, FFmpeg and ffprobe on PATH, a C++17 compiler named g++ and eSpeak NG for phonemization if the bundled backend needs it. On Windows use 64-bit MinGW-w64 with its bin directory on PATH. On Linux use the distribution packages for ffmpeg, g++, python3-venv and espeak-ng. Allow several GB of free disk space if extracting frames. First-time Python package installation normally needs internet. No hosted inference or cloud renderer is called.

Windows Command Prompt, after installing prerequisites, run `Start.bat --preview` then `Start.bat`. On Linux or macOS use the following from the extracted directory.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python build.py --preview --sets
python build.py
```

The first preview compiles raster.cpp. Run a fresh preview after changing compiler or platform and remove stale raster.so, raster.dll or raster.dylib if necessary. With little memory set WORKERS=2 in your shell before building. Rebuilding replaces the episode outputs and Demo-Frames.zip. Use a sibling folder for experiments.

## Editing controls

| Command | Result |
|---|---|
|python new_episode.py "The Last Ticket"|Copy master tools, models and reference files to a sibling directory with an empty output folder. Existing destinations are protected. Change into that directory before editing.|
|python build.py --voice --reset-edit|After writing a new story, generate speech and replace cuts with one starter interval per beat. This overwrites timing edits. Rewrite the scene branches, cast sheet and event cues before rendering.|
|python build.py --voice --preview|Re-record a performance with the same beat structure, retime the existing edit and update the script, cast and storyboard.|
|python inspect_shot.py 35|Create a four-frame diagnostic strip for shot 35.|
|python build.py|Use cached speech, rebuild preview, score, effects, mix, MP4 and demo frames, then run verify.py.|
|python archive.py|Rebuild all three reference archives from the supplied nine MP4s. This replaces the local index and packs. No need to run it when using the supplied files.|

story.json controls each line's spoken text, delivery speed, pause in seconds and optional labels. If a name expands unexpectedly, use the phone-group diagnostic from voice.py to align labels. timeline.json stores the original beat boundaries, shot boundaries and names. timing.py connects those boundaries to the current WAV. A new performance can be shorter or longer. A different beat count requires a fresh edit. Always revise fixed flash times, transitions, the blackout and sound cues for a different plot. The score and effects are synthesized locally with a repeatable seed.

## Two viewers

Open refs/Browser.html to navigate the nine original videos, move by frame, jump to a possible change or open a contact sheet. Extract Frames-01.zip through Frames-03.zip directly into Flash so the paths read frames/172236753/00000.jpg and so on. Each pack includes matching index files. Without these optional packs the page seeks in the included MP4s. Demo-Frames.zip is separate and contains the frames sent to the encoder. All JPEG numbering starts at zero.

For the Three.js set inspector run `python -m http.server 8080 --bind 127.0.0.1` and visit http://127.0.0.1:8080/viewer/ in a WebGL2 browser. Stop with Ctrl+C. The inspector shows five textured environments and lets you change the lens and viewpoint. It omits character overlays and finishing effects. sets.py regenerates the geometry and textures. The final movie uses the CPU rasterizer, NumPy, Pillow and FFmpeg. No GPU is required to encode it.

## Provenance and checks

Read docs/Direction.md and docs/Measurements.md for the source study. Keep the supplied videos, speech indexes and frame archives private as production references. Do not publish this entire package as your own source material. The movie uses original drawn scenes and generated audio. The project builds on the earlier studio's rendering and narration utilities. See models for Kokoro v1.0 INT8 and voices, assets for Open Sans ExtraBold and viewer for the bundled Three.js r170 module and license notices.

The Linux build was exercised with local Python environments for narration and rendering. The preview, shot strip, full encode, decode, frame archive and sibling generation were tested. The interactive viewers were syntax-checked only. Windows and macOS setup were not run. See output/QA.txt for measurements. The reference maker's private pipeline and exact voice are unknown.
