"""Transcribe a narrated clip locally (sherpa-onnx Whisper) with phrase-level timestamps, split at pauses.

  python tools/transcribe_clip.py clip.mp4 --model DIR [--out out.json]
Model: sherpa-onnx-whisper-small.en (github.com/k2-fsa/sherpa-onnx/releases, tag asr-models). English only.
Output: [{start, end, text}]. Phrase times come from pause detection, not word alignment.
"""
import argparse, json, re, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np
def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
def chunks(y, sr=16000, maxlen=24.0, minlen=2.5):
    """Split at the quietest 100 ms windows so words are not cut: energy-based, greedy."""
    win = int(.1 * sr); e = np.array([np.sqrt(np.mean(y[i:i + win] ** 2)) for i in range(0, len(y) - win, win)])
    thr = max(np.percentile(e, 25), 1e-4); out = []; start = 0; n = len(e)
    i = 0
    while start < n:
        end = min(n, start + int(maxlen * 10))
        if end < n:
            cand = [j for j in range(start + int(minlen * 10), end) if e[j] < thr]
            # prefer the longest quiet run near the end of the window
            best = None
            for j in cand:
                if best is None or j >= best: best = j
            end = best if best else end
        out.append((start * win, min(len(y), (end + 1) * win))); start = end + 1
    return out
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('clip', type=Path); ap.add_argument('--model', type=Path, required=True); ap.add_argument('--out', type=Path)
    ap.add_argument('--maxlen', type=float, default=14.0); a = ap.parse_args()
    import sherpa_onnx
    m = a.model; p = 'small.en' if (m / 'small.en-encoder.int8.onnx').exists() else 'base.en'
    rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=str(m / f'{p}-encoder.int8.onnx'), decoder=str(m / f'{p}-decoder.int8.onnx'), tokens=str(m / f'{p}-tokens.txt'), language='en', task='transcribe', num_threads=4)
    y = load(a.clip); res = []
    for lo, hi in chunks(y, maxlen=a.maxlen):
        seg = y[lo:hi]
        if len(seg) < 8000: continue
        s = rec.create_stream(); s.accept_waveform(16000, seg); rec.decode_stream(s); t = s.result.text.strip()
        if t: res.append(dict(start=round(lo / 16000, 2), end=round(hi / 16000, 2), text=t))
    js = json.dumps(res, indent=1, ensure_ascii=False)
    if a.out: a.out.write_text(js, encoding='utf-8')
    print(js)
if __name__ == '__main__': main()
