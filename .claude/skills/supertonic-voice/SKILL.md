---
name: supertonic-voice
description: Use Supertonic 3 (multilingual on-device TTS, best for Hindi) at maximum quality and expressiveness for a film's narration. Covers setup, settings, text prep, expression tags and QA.
---
# Supertonic 3 narration

Use when a film's narrator should be Supertonic (Hindi, or any of 31 languages) instead of Kokoro/ElevenLabs.
Set in film.json: `"narrator": {"engine": "supertonic", "lang": "hi", "voice": "F2", "steps": 12}` then run `python studio/make_video.py episodes/<T>/film.json` as usual.

## Setup
1. `pip install supertonic` (code MIT). Weights (OpenRAIL-M, keep attribution to Supertone Inc.) are only on Hugging Face: `python tools/get_supertonic.py` (pinned revision, SHA256-verified, linked to ~/.cache/supertonic3). Offline: download the repo yourself and use `--from DIR`.
2. `python tools/get_supertonic.py --verify`; `pytest tests/test_supertonic.py`.

## Best-quality settings (from the official docs)
- `total_steps` 12 (range 5-12; default 8 is a speed setting; steps change quality, not duration). Use 12 for final renders, 8 for drafts.
- `speed` 0.95-1.10. Below 0.9 or above 1.2 sounds artificial; get slowness from pauses (`pause` 0.3-0.55 s) not speed.
- `max_chunk_length` 300 with `silence_duration` ~0.28 s; one idea per beat so chunking never splits a thought. Do not use batch mode.
- Always pass `lang` (`hi` for Hindi, `en`; `na` only if unknown). A wrong code is the commonest cause of odd pronunciation.
- Voices F1-F5, M1-M5: audition each with the same line first (`python studio/supertonic_voice.py` on a 3-beat film.json) and pick one per film; keep it for the whole film.

## Text prep for natural speech
- Write Hindi in Devanagari; spell numbers as words; end sentences with `.` `!` `?` (NOT the danda `।`: the model does not treat it as a sentence end) and use commas for breaths. Ellipsis `...` adds about 0.3 s of hesitation and is kept; em dashes become commas; avoid stacked punctuation.
- Short sentences (6-14 words), varied length. Questions rise naturally; do not add "?" to statements.
- Expression tags inline where a human would react: `<breath>` before a confession or reveal, `<sigh>` for tired or sad turns, `<laugh>` after a joke. Max one tag per beat, none on the hook or clue lines. Tags are removed from captions automatically.
- Vary `delivery` per beat (hook, story, reveal, confess, whisper, final) so speed std stays >= 0.03.

See also the supertonic-script-writing skill and tools: `tools/supertonic_lint.py` (pre-voice check), `tools/supertonic_lab.py` (voice audition).

## QA
Read output/VoiceReport.txt. Listen for clipped endings and flat runs. Word timings for captions are estimated, not aligned: check caption sync on the storyboard and nudge `pause` if a caption leads or lags.

## Limits
Official repos are archived; no voice cloning is used here. Only the 10 listed tags are guaranteed (`<laugh> <breath> <sigh>` verified in docs).
