"""Rough 'ears' for the narration: transcribe each beat with offline PocketSphinx and compare with the script.

  python tools/hear_check.py film.json        (run in the episode folder after the voice step)
Low accuracy by design, so it only flags beats where less than ~45% of the words were recognised (mangled names, swallowed
endings, rushed speech). It cannot judge expressiveness; a human listen is still needed for that.
"""
import json, re, sys, wave
from pathlib import Path
import numpy as np
from pocketsphinx import Decoder, get_model_path
from scipy.signal import resample_poly
film = json.loads(Path(sys.argv[1]).read_text()); out = Path('output')
beats = json.loads((out / 'beats.json').read_text())
with wave.open(str(out / 'narration.wav')) as w: sr = w.getframerate(); y = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float)
y16 = resample_poly(y, 2, 3).astype('<i2')  # 24 kHz -> 16 kHz
mp = Path(get_model_path())
norm = lambda t: re.findall(r"[a-z']+", t.lower())
rows = []; low = 0
for b in beats:
    seg = y16[int(b['start'] * 16000):int(b['speech_end'] * 16000)]
    d = Decoder(hmm=str(mp / 'en-us' / 'en-us'), lm=str(mp / 'en-us' / 'en-us.lm.bin'), dict=str(mp / 'en-us' / 'cmudict-en-us.dict'), loglevel='FATAL')
    d.start_utt(); d.process_raw(seg.tobytes(), False, True); d.end_utt()
    heard = norm(d.hyp().hypstr if d.hyp() else ''); want = norm(b['text'])
    hit = sum(1 for wd in want if wd in heard) / max(1, len(want)); low += hit < .45
    rows.append(f"{b['id']:<10} {hit:4.0%}  heard: {' '.join(heard)[:70]}")
print('\n'.join(rows)); print(f'{low} of {len(beats)} beats below 45% recognition')
