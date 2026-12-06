"""Audition one narration line at several speeds with local Kokoro (am_michael).

  python tools/voice_lab.py "I've never waited so long in the dark." --speeds 0.95 1.0 1.08
  python tools/voice_lab.py story.json --id zero --speeds 0.95 1.0     # a line from a story.json

Writes scratch/<speed>.wav next to the current folder and prints seconds per take.
Run from an episode folder (needs models/ and duration_graph.py, voice.py there).
"""
import argparse, json, sys, tempfile, wave
from pathlib import Path
sys.path.insert(0, str(Path.cwd()))
import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro
from duration_graph import timing_model
import voice
ap = argparse.ArgumentParser()
ap.add_argument('line', help='text, or a story.json path with --id')
ap.add_argument('--id'); ap.add_argument('--speeds', type=float, nargs='+', default=[0.95, 1.02, 1.1])
ap.add_argument('--out', default='scratch')
a = ap.parse_args()
text = a.line
if a.id:
    text = next(r['spoken'] for r in json.load(open(a.line)) if r['id'] == a.id)
out = Path(a.out); out.mkdir(exist_ok=True)
opts = ort.SessionOptions(); opts.intra_op_num_threads = 3
with tempfile.TemporaryDirectory() as tmp:
    timed = Path(tmp) / 't.onnx'; timing_model(Path('models/kokoro-v1.0.int8.onnx'), timed)
    sess = ort.InferenceSession(str(timed), sess_options=opts, providers=['CPUExecutionProvider'])
    eng = Kokoro.from_session(sess, 'models/voices-v1.0.bin')
    for sp in a.speeds:
        y, marks = voice.render_take(eng, sess, dict(spoken=text, speed=sp))
        p = out / f'{sp:g}.wav'
        with wave.open(str(p), 'wb') as f:
            f.setparams((1, 2, voice.SR, 0, 'NONE', '')); f.writeframes((y / max(.001, abs(y).max()) * .86 * 32767).astype('<i2').tobytes())
        print(f'speed {sp:g}: {len(y)/voice.SR:.2f} s -> {p}')
