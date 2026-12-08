"""Audition a Hindi/multilingual line with Supertonic across voices, speeds or tags, to pick the narrator by ear.

  python tools/supertonic_lab.py "text" --voices F1,F2,M1 --speeds 0.95,1.05 --lang hi --out lab/
Writes one wav per combination and prints durations. Use steps 12 (final quality).
"""
import argparse
from pathlib import Path
import numpy as np
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('text'); ap.add_argument('--voices', default='F1,F2,F3,F4,F5,M1,M2,M3,M4,M5'); ap.add_argument('--speeds', default='1.0')
    ap.add_argument('--lang', default='hi'); ap.add_argument('--steps', type=int, default=12); ap.add_argument('--out', type=Path, default=Path('lab')); a = ap.parse_args()
    from supertonic import TTS
    t = TTS(auto_download=False); a.out.mkdir(parents=True, exist_ok=True)
    for v in a.voices.split(','):
        st = t.get_voice_style(voice_name=v)
        for sp in map(float, a.speeds.split(',')):
            w, d = t.synthesize(text=a.text, voice_style=st, total_steps=a.steps, speed=sp, lang=a.lang)
            f = a.out / f'{v}_{sp:.2f}.wav'; t.save_audio(np.asarray(w).ravel(), str(f)); print(f, f'{float(d[0]):.2f}s')
if __name__ == '__main__': main()
