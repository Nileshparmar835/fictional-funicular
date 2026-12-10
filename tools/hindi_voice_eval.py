"""Repeatable Hindi voice evaluation harness for Supertonic (objective metrics + listening sheet + samples).

  python tools/hindi_voice_eval.py --out evals/run1 [--voices F1,F2,M1,M2] [--steps 12] [--speeds 1.0] [--categories everyday,short] [--asr DIR_multilingual_whisper]
Writes samples/*.wav, report.json, REPORT.md (tables per voice/setting, flags) and listening_sheet.csv (blank columns for a HUMAN to rate).
Objective metrics: duration, chars/s, peak, RMS, clipping, lead/trail silence, pauses (count, longest), F0 contour spread in semitones (low = monotone),
loudness variation, and, if --asr is given, character error rate of a Whisper round trip (intelligibility proxy, NOT a naturalness score).
Nothing here can say a voice is human-like: that needs listening. The harness only catches measurable problems and makes A/B comparison repeatable.
"""
import argparse, csv, json, re, time, unicodedata
from pathlib import Path
import numpy as np
SR = 44100
def f0_track(y, sr=SR):
    import math
    ds = 4; x = y[:len(y) // ds * ds].reshape(-1, ds).mean(1); fs = sr // ds
    fl, hop = int(.04 * fs), int(.01 * fs); lo, hi = int(fs / 350), int(fs / 70); out = []
    thr = max(np.percentile(np.abs(x), 60) * .5, 1e-3)
    for i in range(0, len(x) - fl - hi, hop):
        w = x[i:i + fl + hi]; seg = w[:fl]
        if np.sqrt(np.mean(seg ** 2)) < thr: continue
        ac = np.array([np.dot(seg, w[k:k + fl]) for k in range(lo, hi)]); e0 = np.dot(seg, seg) + 1e-9
        k = int(np.argmax(ac)); r = ac[k] / e0
        if r > .45: out.append(12 * math.log2(fs / (lo + k) / 100))
    return np.array(out)
def metrics(y):
    a = np.abs(y); act = np.flatnonzero(a > .01)
    lead = act[0] / SR if len(act) else len(y) / SR; trail = (len(y) - act[-1]) / SR if len(act) else 0
    fr = int(.02 * SR); rms = np.array([np.sqrt(np.mean(y[i:i + fr] ** 2)) for i in range(0, len(y) - fr, fr)])
    quiet = rms < max(rms.max() * .02, 1e-4); pauses = []; run = 0
    for q in quiet[int(lead / .02):len(quiet) - int(trail / .02)]:
        if q: run += 1
        elif run: pauses.append(run * .02); run = 0
    voiced = 20 * np.log10(rms[~quiet] + 1e-9); f0 = f0_track(y)
    st = np.std(f0 - np.median(f0)) if len(f0) > 20 else float('nan')
    return dict(dur=round(len(y) / SR, 2), peak_db=round(20 * np.log10(a.max() + 1e-9), 1), rms_db=round(float(20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9)), 1),
                clip=round(float(np.mean(a > .999)), 5), lead=round(lead, 2), trail=round(trail, 2), pauses=len([p for p in pauses if p > .25]),
                longest_pause=round(max(pauses), 2) if pauses else 0, f0_spread_st=round(float(st), 2), loud_var_db=round(float(np.std(voiced)), 1) if len(voiced) else 0)
def norm(t): return re.sub(r'[^ऀ-ॿ ]', '', unicodedata.normalize('NFC', t).replace('।', ' ')).replace('़', '').replace('  ', ' ').strip()
def cer(ref, hyp):
    r, h = norm(ref).replace(' ', ''), norm(hyp).replace(' ', '')
    if not r: return None
    d = list(range(len(h) + 1))
    for i, c in enumerate(r, 1):
        p, d[0] = d[0], i
        for j, c2 in enumerate(h, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (c != c2))
    return round(d[len(h)] / len(r), 3)
def make_asr(model):
    import sherpa_onnx
    m = Path(model); pre = 'small' if (m / 'small-encoder.int8.onnx').exists() else 'tiny'
    r = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=str(m / f'{pre}-encoder.int8.onnx'), decoder=str(m / f'{pre}-decoder.int8.onnx'), tokens=str(m / f'{pre}-tokens.txt'), language='hi', task='transcribe', num_threads=2)
    def run(y):
        import subprocess
        yy = np.interp(np.linspace(0, len(y), int(len(y) * 16000 / SR)), np.arange(len(y)), y).astype(np.float32)
        s = r.create_stream(); s.accept_waveform(16000, yy); r.decode_stream(s); return s.result.text.strip()
    return run
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', type=Path, required=True); ap.add_argument('--voices', default='F1,F2,M1,M2'); ap.add_argument('--steps', default='12'); ap.add_argument('--speeds', default='1.0')
    ap.add_argument('--categories'); ap.add_argument('--scripts', type=Path, default=Path(__file__).with_name('hindi_eval_scripts.json')); ap.add_argument('--asr'); ap.add_argument('--silence', type=float, default=.28); a = ap.parse_args()
    from supertonic import TTS
    import soundfile as sf
    tts = TTS(auto_download=False); cats = json.loads(a.scripts.read_text(encoding='utf-8'))['categories']
    if a.categories: cats = {k: v for k, v in cats.items() if k in a.categories.split(',')}
    asr = make_asr(a.asr) if a.asr else None
    (a.out / 'samples').mkdir(parents=True, exist_ok=True); rows = []
    for v in a.voices.split(','):
        st = tts.get_voice_style(voice_name=v)
        for steps in map(int, a.steps.split(',')):
            for sp in map(float, a.speeds.split(',')):
                for cat, items in cats.items():
                    for it in items:
                        t0 = time.time(); w, d = tts.synthesize(text=it['text'], voice_style=st, total_steps=steps, speed=sp, max_chunk_length=300, silence_duration=a.silence, lang='hi')
                        y = np.asarray(w, np.float32).ravel(); name = f"{it['id']}__{v}_s{steps}_x{sp:.2f}.wav"; sf.write(a.out / 'samples' / name, y, SR)
                        m = metrics(y); m.update(id=it['id'], category=cat, voice=v, steps=steps, speed=sp, file=name, rtf=round((time.time() - t0) / (len(y) / SR), 3), chars_per_s=round(len(norm(it['text']).replace(' ', '')) / (len(y) / SR), 1))
                        if asr: m['asr_text'] = asr(y); m['cer'] = cer(it['text'], m['asr_text'])
                        rows.append(m); print(name, m['dur'], 's', 'f0', m['f0_spread_st'], 'cer', m.get('cer'), flush=True)
    (a.out / 'report.json').write_text(json.dumps(rows, ensure_ascii=False, indent=1, default=float), encoding='utf-8')
    with open(a.out / 'listening_sheet.csv', 'w', newline='', encoding='utf-8') as f:
        wr = csv.writer(f); wr.writerow(['file', 'text_id', 'pronunciation_1_5', 'naturalness_1_5', 'flow_1_5', 'pauses_1_5', 'rhythm_1_5', 'expressiveness_1_5', 'robotic_yes_no', 'notes'])
        for r in rows: wr.writerow([r['file'], r['id'], '', '', '', '', '', '', '', ''])
    flags = []
    for r in rows:
        if r['clip'] > 0: flags.append(f"{r['file']}: clipping {r['clip']}")
        if r['longest_pause'] > 0.9: flags.append(f"{r['file']}: internal pause {r['longest_pause']} s")
        if r['lead'] > .35 or r['trail'] > .6: flags.append(f"{r['file']}: lead {r['lead']} / trail {r['trail']} s of silence")
        if r['f0_spread_st'] == r['f0_spread_st'] and r['f0_spread_st'] < 1.5 and r['dur'] > 2: flags.append(f"{r['file']}: flat pitch (F0 spread {r['f0_spread_st']} st)")
        if r.get('cer') is not None and r['cer'] > .5: flags.append(f"{r['file']}: ASR round-trip CER {r['cer']} (possible mispronunciation or weak ASR)")
    L = ['# Hindi voice evaluation (objective)', f'Voices {a.voices}; steps {a.steps}; speeds {a.speeds}; lines {len(rows)}.', '', 'Objective only. Naturalness, expressiveness and human-likeness need a human listener: fill `listening_sheet.csv`.', '',
         '## Per voice/setting (means)', '| voice | steps | speed | dur s | chars/s | F0 spread st | loud var dB | pauses | longest pause | lead s | trail s | CER |', '|---|---|---|---|---|---|---|---|---|---|---|---|']
    keys = sorted({(r['voice'], r['steps'], r['speed']) for r in rows})
    for k in keys:
        g = [r for r in rows if (r['voice'], r['steps'], r['speed']) == k]; mean = lambda f: round(float(np.nanmean([r[f] for r in g])), 2)
        cers = [r['cer'] for r in g if r.get('cer') is not None]
        L.append(f"| {k[0]} | {k[1]} | {k[2]} | {mean('dur')} | {mean('chars_per_s')} | {mean('f0_spread_st')} | {mean('loud_var_db')} | {mean('pauses')} | {mean('longest_pause')} | {mean('lead')} | {mean('trail')} | {round(float(np.mean(cers)), 3) if cers else '-'} |")
    L += ['', '## Flags'] + (['- ' + f for f in flags] if flags else ['- none']) + ['', '## Interpretation guide',
          '- F0 spread under about 1.5 semitones on a >2 s line is a monotone warning; very high values (>6) can mean unstable pitch.',
          '- chars/s far above ~14 sounds rushed, far below ~9 sounds dragged (Devanagari letters, rough guide, verify by ear).',
          '- CER is a Whisper round trip; Hindi Whisper-small is itself imperfect, so use it to compare settings, not as an absolute score.']
    (a.out / 'REPORT.md').write_text('\n'.join(L), encoding='utf-8'); print('\n'.join(L[:20]))
if __name__ == '__main__': main()
