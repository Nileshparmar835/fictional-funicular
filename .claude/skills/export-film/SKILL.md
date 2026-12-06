---
name: export-film
description: Encode the full portrait MP4 and run technical checks.
---

# Export Film

Run python build.py after the preview and sound pass. For low memory set WORKERS=2. Inspect output/QA.txt for decode, frame count, drift and peak. Compare first, middle, last and fastest shots to the script and captions. Review the encoded audio for intelligibility. If clipping, revise sound.py and rerun. Keep SRT as an editing sidecar since the MP4 already has captions. Report measured duration, resolution and tested environments.
