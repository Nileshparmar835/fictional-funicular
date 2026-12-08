"""Fetch and verify the Supertonic 3 weights (pinned revision). Needs Hugging Face reachable, or --from DIR with the files.

  python tools/get_supertonic.py            # download (huggingface_hub) into models/supertonic3, verify, link into ~/.cache/supertonic3
  python tools/get_supertonic.py --from D   # copy a folder you downloaded yourself, then verify
  python tools/get_supertonic.py --verify   # only verify
Weights are OpenRAIL-M: keep attribution to Supertone Inc. and respect the use restrictions.
"""
import argparse, hashlib, shutil, sys
from pathlib import Path
REPO, REV = 'supertone-oss-archive/supertonic-3', 'aafc6e32416a594460b32413efc49d7fe4ce6d46'
SHA = {'onnx/duration_predictor.onnx': 'c3eb91414d5ff8a7a239b7fe9e34e7e2bf8a8140d8375ffb14718b1c639325db',
       'onnx/text_encoder.onnx': 'c7befd5ea8c3119769e8a6c1486c4edc6a3bc8365c67621c881bbb774b9902ff',
       'onnx/vector_estimator.onnx': '883ac868ea0275ef0e991524dc64f16b3c0376efd7c320af6b53f5b780d7c61c',
       'onnx/vocoder.onnx': '085de76dd8e8d5836d6ca66826601f615939218f90e519f70ee8a36ed2a4c4ba',
       'onnx/tts.json': '42078d3aef1cd43ab43021f3c54f47d2d75ceb4e75f627f118890128b06a0d09',
       'onnx/unicode_indexer.json': '9bf7346e43883a81f8645c81224f786d43c5b57f3641f6e7671a7d6c493cb24f'}
DEST = Path(__file__).resolve().parent.parent / 'models' / 'supertonic3'
def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()
def join_parts():
    for big in ('vector_estimator', 'vocoder'):
        out = DEST / 'onnx' / (big + '.onnx'); parts = sorted((DEST / 'onnx').glob(big + '.onnx.part-*'))
        if parts and not (out.exists() and sha(out) == SHA['onnx/' + big + '.onnx']):
            with open(out, 'wb') as f:
                for p in parts: f.write(p.read_bytes())
def verify():
    join_parts()
    bad = [k for k, v in SHA.items() if not (DEST / k).exists() or sha(DEST / k) != v]
    for k in SHA: print(('OK      ' if k not in bad else 'MISSING/BAD ') + k)
    return not bad
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--from', dest='src', type=Path); ap.add_argument('--verify', action='store_true'); a = ap.parse_args()
    if a.src:
        for k in list(SHA) + ['voice_styles/%s%d.json' % (g, i) for g in 'FM' for i in range(1, 6)]:
            s = a.src / k if (a.src / k).exists() else a.src / Path(k).name
            if s.exists(): (DEST / k).parent.mkdir(parents=True, exist_ok=True); shutil.copy2(s, DEST / k)
    elif not a.verify:
        from huggingface_hub import snapshot_download
        snapshot_download(REPO, revision=REV, local_dir=DEST)
    ok = verify()
    if ok:
        link = Path.home() / '.cache' / 'supertonic3'
        if not link.exists(): link.parent.mkdir(parents=True, exist_ok=True); link.symlink_to(DEST, target_is_directory=True)
    sys.exit(0 if ok else 1)
if __name__ == '__main__': main()
