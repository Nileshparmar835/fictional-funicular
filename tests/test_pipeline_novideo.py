"""Integrated NO-VIDEO workflow test on episodes/The-Window-Tax:
topic research -> fact verification -> topic selection -> hooks -> outline -> Hindi script -> vocabulary validation ->
voiceover preparation -> Supertonic Hindi synthesis -> audio quality evaluation.  Writes episodes/The-Window-Tax/pipeline_report.md.
Network-free: it checks the saved research artifacts; synthesis needs the Supertonic weights (skipped if absent). Never renders video."""
import json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np, pytest
R = Path(__file__).resolve().parent.parent; E = R / 'episodes' / 'The-Window-Tax'
sys.path.insert(0, str(R / 'tools')); sys.path.insert(0, str(R / 'studio'))
LOG = []
def log(stage, ok, note): LOG.append((stage, ok if isinstance(ok, str) else 'PASS' if ok else 'FAIL', note))
def py(*a): return subprocess.run([sys.executable, *map(str, a)], capture_output=True, text=True, cwd=R)
def test_01_research_files_exist():
    need = ['research.md', 'topics.md', 'research.json', 'sources.md', 'hooks.md', 'outline.md', 'script.md', 'film.json']
    miss = [n for n in need if not (E / n).exists()]; log('01 stage files', not miss, f'missing {miss}' if miss else f'{len(need)} files present'); assert not miss
    t = (E / 'research.md').read_text(encoding='utf-8')
    for b in ['direct observation', 'hypothesis', 'unknown']: assert b in t
def test_02_topic_selection_scored_and_sourced():
    t = (E / 'topics.md').read_text(encoding='utf-8'); assert 'Winner central claim' in t and 'https://' in t
    rejected = 'rejected: unverifiable' in t; log('02 topic selection', rejected, 'unverifiable topic rejected, winner has source URL'); assert rejected
def test_03_fact_gate():
    r = py('tools/factsheet.py', 'check', E / 'research.json'); log('03 fact gate', r.returncode == 0, r.stdout.strip().splitlines()[-1]); assert r.returncode == 0
    d = json.loads((E / 'research.json').read_text(encoding='utf-8')); assert len({re.sub('^www.', '', u['url'].split('/')[2]) for u in [s for s in d['central_claim']['sources']]}) >= 2
    assert d['uncertain_details'] and d.get('stamp') is None or d['stamp']['label'] == 'DOCUMENTED'
def test_04_uncertain_details_not_in_script():
    s = (E / 'film.json').read_text(encoding='utf-8')
    for bad in ['सिक्कों', 'फ्रांस', 'एक सौ पचपन', 'एक सौ छप्पन']: assert bad not in s
    log('04 uncertain details cut', True, 'reason-for-tax and exact-years absent from script')
def test_05_hooks_and_outline():
    h = (E / 'hooks.md').read_text(encoding='utf-8'); n = len(re.findall(r'^\d+\. ', h, re.M)); log('05 hooks', n == 10 and 'WINNER' in h, f'{n} hooks, winner marked'); assert n == 10 and 'WINNER' in h
    o = (E / 'outline.md').read_text(encoding='utf-8'); assert o.count('\n|') >= 8
def test_06_hindi_script_and_vocabulary():
    r = py('tools/hindi_script_check.py', E / 'film.json'); ok = r.returncode == 0; log('06 Hindi script + vocabulary check', ok, r.stdout.strip().splitlines()[-1]); assert ok
    r2 = py('tools/supertonic_lint.py', E / 'film.json'); ok2 = r2.returncode == 0; log('06b supertonic lint', ok2, r2.stdout.strip().splitlines()[-1]); assert ok2
def test_07_voice_prep_no_digits_latin_danda():
    import supertonic_voice as sv
    film = json.loads((E / 'film.json').read_text(encoding='utf-8'))
    for b in film['beats']:
        t = sv.prepare(b['spoken']); assert not re.search(r'[0-9A-Za-z।॥]', sv.clean(t)), t; assert len(t) < 300
    log('07 voiceover prep', True, f"{len(film['beats'])} beats clean (no digits/Latin/danda, <300 chars)")
def test_08_synthesis_and_audio_eval():
    import get_supertonic as g
    if not (g.DEST / 'onnx' / 'vocoder.onnx').exists(): pytest.skip('Supertonic weights not installed')
    a = E / 'audio'
    r = py('studio/supertonic_voice.py', E / 'film.json', a); log('08 Supertonic synthesis', r.returncode == 0, r.stdout.strip().splitlines()[0] if r.stdout.strip() else r.stderr[-200:]); assert r.returncode == 0
    with wave.open(str(a / 'narration.wav')) as w: sr = w.getframerate(); y = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
    import hindi_voice_eval as ev
    m = ev.metrics(y); fl = []
    if m['clip'] > 0: fl.append('clipping')
    if m['f0_spread_st'] < 3: fl.append('flat pitch (monotone risk)')
    if m['loud_var_db'] < 4: fl.append('flat loudness')
    if m['dur'] < 20: fl.append('shorter than 20 s')
    log('09 audio objective metrics', not fl, f"sr {sr}, {m['dur']} s, peak {round(float(m['peak_db']), 1)} dB, F0 spread {m['f0_spread_st']} st, loudness var {m['loud_var_db']} dB, longest pause {m['longest_pause']} s, flags {fl or 'none'}")
    assert sr == 44100 and not fl, fl
    log('10 human listening', 'NOT ASSESSED', 'NOT ASSESSED by this test: naturalness, expressiveness, pronunciation need a human listener (listening_sheet.csv)')
def test_zz_write_report():
    L = ['# Pipeline report, no-video integrated test (The Window Tax)', '', 'Run by `python -m pytest tests/test_pipeline_novideo.py`. No video was rendered.', '', '| Stage | Result | Note |', '|---|---|---|']
    L += [f'| {s} | {r} | {n} |' for s, r, n in LOG]
    L += ['', 'Limits: sources are institutional web pages read once (no primary Act text); script is 37 s, under the 55 s target; cast/places are not defined (film.json is a draft and not renderable); Supertonic naturalness is not judged here.']
    (E / 'pipeline_report.md').write_text('\n'.join(L) + '\n', encoding='utf-8')
