---
name: perform-kokoro
description: Direct free local Kokoro takes and derive caption timing.
---

# Perform Kokoro

Use the supplied am_michael voice. Try two speeds on the first line in separate scratch folders via voice.py. Test 1.08–1.15 for momentum, 0.94–1.02 for a reveal. Let punctuation shape stress. Rest 0.08–0.2 seconds between related clauses and longer before a reversal. Remove stale labels. If group counts differ supply one display string per printed phone group, joining words only where needed. For a new plot run python build.py --voice --reset-edit once. For a new take on identical beats run python build.py --voice --preview. Inspect words.json and listen especially for names and clipped endings. Change the wording if emphasis fails.

## Expressive recipe (proven on "The Number Above My Brother")
See docs/Playbook.md section 4 for the full table. In short: am_michael; speed by job (hook/list 1.10-1.15, normal 1.04-1.08,
reveal 0.98-1.02, emotional hit 0.95); pause 0.14-0.24 inside flow, 0.3-0.42 before a reveal, 0.5-0.55 after a gut-punch,
2.1 s after the last line. One idea per line. Numbers as words. Use `python tools/voice_lab.py "line" --speeds 0.95 1.02 1.1`
to audition. Re-listen for clipped endings and names; reword if stress fails.
