"""Audition a narration line at several speeds with local Kokoro (studio voice engine).

  python tools/voice_lab.py "I have never waited so long in the dark." --speeds 0.95 1.0 1.08
  python tools/voice_lab.py film.json --id clue --speeds 0.95 1.0       # a beat from a film.json
  add --voice am_michael:0.7,am_puck:0.3 to try a voice blend; --delivery confess to use a preset's speed

Writes scratch/<speed>.wav in the current folder and prints seconds per take. Run from an episode folder with the repo .venv.
"""
import argparse, json, sys, tempfile, wave
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'studio'))
import numpy as np, onnxruntime as ort
from kokoro_onnx import Kokoro
from duration_graph import timing_model
import voice
ap = argparse.ArgumentParser(); ap.add_argument('line'); ap.add_argument('--id'); ap.add_argument('--speeds', type=float, nargs='+', default=[0.95, 1.02, 1.1])
ap.add_argument('--voice', default='am_michael'); ap.add_argument('--delivery'); ap.add_argument('--out', default='scratch'); ap.add_argument('--lang', default='en-us'); a = ap.parse_args()
text = a.line
if a.id: text = next(b['spoken'] for b in json.load(open(a.line))['beats'] if b['id'] == a.id)
speeds = [min(1.5, voice.DELIVERY[a.delivery][0] * voice.profile(a.voice)['speed_mul'])] if a.delivery else a.speeds
out = Path(a.out); out.mkdir(exist_ok=True); opts = ort.SessionOptions(); opts.intra_op_num_threads = 3
with tempfile.TemporaryDirectory() as tmp:
    timed = Path(tmp) / 't.onnx'; timing_model(voice.MODELS / 'kokoro-v1.0.int8.onnx', timed)
    sess = ort.InferenceSession(str(timed), sess_options=opts, providers=['CPUExecutionProvider'])
    eng = Kokoro.from_session(sess, str(voice.MODELS / 'voices-v1.0.bin'))
    for sp in speeds:
        y, _ = voice.render_take(eng, sess, text, sp, a.voice, None, a.lang); y = y / max(.001, abs(y).max()) * .86
        p = out / f'{sp:g}.wav'
        with wave.open(str(p), 'wb') as f: f.setparams((1, 2, voice.SR, 0, 'NONE', '')); f.writeframes((y * 32767).astype('<i2').tobytes())
        print(f'speed {sp:g}: {len(y) / voice.SR:.2f} s -> {p}')
