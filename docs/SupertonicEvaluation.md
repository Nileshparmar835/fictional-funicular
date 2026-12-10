# Supertonic 3 (Hindi) evaluation and improvement system

**Model inspected (local, not re-downloaded):** Supertonic 3 v1.7.3 (split "opensource-multilingual", about 99M parameters, 44.1 kHz), python package `supertonic` 1.3.1, weights in `models/supertonic3` (hashes match the official ones). Voices F1-F5 and M1-M5. Inference: `TTS(auto_download=False).synthesize(text, voice_style, total_steps=8, speed=1.05, max_chunk_length, silence_duration=0.3, lang)`.

**Verified behaviours** (tested in this repo): text is NFKD-normalised and wrapped in a language tag; there is no Hindi number normaliser, so write numbers as words; only `. ! ?` end sentences (the danda is not a sentence end); chunking at 300 characters with 0.28 s gaps; more steps change quality, not duration; `...` adds about 0.3 s; `<breath> <sigh> <laugh>` add 0.35-0.47 s; speed 0.9 is about 11 % longer and 1.25 about 20 % shorter.

**Configurable** (film.json `narrator` and harness flags): voice, steps, speed per delivery, chunk silence, language, text preparation (`studio/supertonic_voice.py prepare`), lint (`tools/supertonic_lint.py`), Hindi checker (`tools/hindi_script_check.py`).

**Repeatable harness:** `python tools/hindi_voice_eval.py --out DIR --voices F2,M1 --steps 12 --speeds 1.0 --asr <whisper dir>` over 10 categories in `tools/hindi_eval_scripts.json` (everyday, short, long story, questions, emotional, suspense, deadpan humour, numbers and dates, names, difficult). It writes samples, report.json, REPORT.md and a blank human listening sheet. Latest run: `docs/analysis/hindi_voice_eval/REPORT.md`.

**What is and is not known:** objective timing, level, silence, pause and pitch-spread metrics are measured. Pronunciation, naturalness, flow, expressiveness and robotic sound are NOT measured: the ASR check is unreliable here (see report) and no human has rated the samples. Do not describe the voice as human-like until the listening sheet is filled.
**Improvements made:** vocabulary-driven lint, expression-tag and pause rules, numbers and name spelling rules, per-delivery speed and pause tables, trimming of silence, repeatable evaluation.
