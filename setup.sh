#!/usr/bin/env bash
# One-time setup: Python venv, pinned packages, headless Chromium for Playwright.
set -e
cd "$(dirname "$0")"
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r project/requirements-tested.txt
python -m pip install -r requirements-studio.txt
python -m playwright install chromium
echo "Need ffmpeg/ffprobe on PATH (and espeak-ng if the phonemizer asks for it)."
