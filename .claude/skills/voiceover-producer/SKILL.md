---
name: voiceover-producer
description: Prepare and produce the narration: choose the engine (Supertonic for Hindi, Kokoro for English), configure speed, voice style, steps, pauses, chunking and normalisation, run the Hindi lint and the audio evaluation, and report what could and could not be assessed.
---

# voiceover-producer

## Responsibilities
- Select the engine from film.json `narrator.engine` (supertonic for Hindi, default Kokoro for English).
- Prepare text: numbers as words, `.` not danda, one expression tag per beat at most, chunk under 300 characters.
- Synthesize, then evaluate with tools/hindi_voice_eval.py metrics. Never claim "human-like" from a successful generation.
- Deliver word timing for captions.

## Inputs
- Script and beats from shorts-scriptwriter.
- `studio/supertonic_voice.py`, `tools/supertonic_lint.py`, `tools/hindi_voice_eval.py`, `.claude/skills/supertonic-voice/SKILL.md`, `.claude/skills/supertonic-script-writing/SKILL.md`.
- Models in models/supertonic3 (do not re-download).

## Outputs
- `output/voice.wav` and stems, `output/VoiceReport.txt`, timing JSON, an audio evaluation report with a listening sheet for a human.

## Workflow
1. Lint: `python tools/supertonic_lint.py episodes/<T>/film.json` and `python tools/hindi_script_check.py`.
2. Choose voice (default per docs/analysis/hindi_voice_eval/REPORT.md), speed 0.95-1.15 per delivery, steps 12, pauses 0.14-0.55 s.
3. Synthesize through `python studio/make_video.py ... --steps voice`.
4. Evaluate: clipping, lead and trail silence, pauses, F0 spread, loudness variation, optional Whisper CER (`tools/hindi_voice_eval.py --asr`).
5. Write the report. State: naturalness, expressiveness and human-likeness need a human listener; objective metrics only.
6. Hand to sound-designer and caption-generator.

## Quality standards
- No clipping, trailing silence under 0.8 s, last line has about 2 s hold.
- Report separates measured from not assessed.
- Configurable: speed, voice, steps, silence, chunk length, normalisation.

## Error handling
- Model files missing: `python tools/get_supertonic.py` restores from the repo parts; never download from blocked hosts.
- Monotone warning: change delivery or sentence length, not just speed.
- Mispronounced word: respell phonetically in Devanagari or add to the pronunciation map.
- ASR model absent: skip CER, say so.

## Examples
`python tools/hindi_voice_eval.py --out /tmp/eval --voices F2,M1 --categories short,everyday` -> REPORT.md with per-voice means and flags.

## Integration with other skills
- Upstream (feeds this skill): shorts-scriptwriter
- Downstream (consumes this skill): sound-designer, caption-generator, shorts-quality-critic, rendering-engineer
- Hand-offs are files in `episodes/<Title>/` (see production-orchestrator for the stage table). Never keep a decision only in chat.

## Test cases
- Synthesize one Hindi line with Supertonic and verify the WAV exists, 44.1 kHz and non-silent (tests/test_supertonic.py).
- Run the eval harness on two voices (see command).
- Lint rejects Latin letters in a Hindi beat.

## Classic English route (perform-kokoro)
# Perform Kokoro

Use the supplied am_michael voice. Try two speeds on the first line in separate scratch folders via voice.py. Test 1.08–1.15 for momentum, 0.94–1.02 for a reveal. Let punctuation shape stress. Rest 0.08–0.2 seconds between related clauses and longer before a reversal. Remove stale labels. If group counts differ supply one display string per printed phone group, joining words only where needed. For a new plot run python build.py --voice --reset-edit once. For a new take on identical beats run python build.py --voice --preview. Inspect words.json and listen especially for names and clipped endings. Change the wording if emphasis fails.

## Expressive recipe (proven on "The Number Above My Brother")
See docs/Playbook.md section 4 for the full table. In short: am_michael; speed by job (hook/list 1.10-1.15, normal 1.04-1.08,
reveal 0.98-1.02, emotional hit 0.95); pause 0.14-0.24 inside flow, 0.3-0.42 before a reveal, 0.5-0.55 after a gut-punch,
2.1 s after the last line. One idea per line. Numbers as words. Use `python tools/voice_lab.py "line" --speeds 0.95 1.02 1.1`
to audition. Re-listen for clipped endings and names; reword if stress fails.
