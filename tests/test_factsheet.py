import json, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent; T = R / 'tools' / 'factsheet.py'
def src(url, typ='secondary'): return dict(url=url, title='t', publisher='p', type=typ, retrieved='2026-12-09', supports='confirms the claim')
def doc(**kw):
    d = dict(title='x', framing='documented', central_claim=dict(text='A happened', status='verified', sources=[src('https://a.org/1'), src('https://b.com/2')]),
             supporting_claims=[dict(text='B', status='verified', sources=[src('https://c.org/x', 'primary'), src('https://d.org/y')])], uncertain_details=[], fiction_elements=[], stamp=None)
    d.update(kw); return d
def run(cmd, d, tmp):
    f = tmp / 'research.json'; f.write_text(json.dumps(d), encoding='utf-8')
    return subprocess.run([sys.executable, str(T), cmd, str(f)], capture_output=True, text=True), f
def test_positive_verified_and_stamped(tmp_path):
    r, f = run('check', doc(), tmp_path); assert r.returncode == 0, r.stdout
    r, f = run('stamp', doc(), tmp_path); assert r.returncode == 0 and json.loads(f.read_text())['stamp']['label'] == 'DOCUMENTED'
def test_single_source_fails(tmp_path):
    d = doc(); d['central_claim']['sources'] = [src('https://a.org/1')]
    r, _ = run('check', d, tmp_path); assert r.returncode == 1 and '2 sources' in r.stdout
def test_same_domain_twice_fails(tmp_path):
    d = doc(); d['central_claim']['sources'] = [src('https://a.org/1'), src('https://a.org/2')]
    r, _ = run('check', d, tmp_path); assert r.returncode == 1
def test_missing_date_fails(tmp_path):
    d = doc(); del d['central_claim']['sources'][0]['retrieved']
    r, _ = run('check', d, tmp_path); assert r.returncode == 1 and 'retrieved' in r.stdout
def test_fiction_never_stamped(tmp_path):
    r, f = run('stamp', doc(framing='fiction'), tmp_path); assert r.returncode != 0 and json.loads(f.read_text())['stamp'] is None
def test_unverified_status_blocks_stamp(tmp_path):
    d = doc(); d['central_claim']['status'] = 'unverified'
    r, f = run('stamp', d, tmp_path); assert r.returncode != 0 and json.loads(f.read_text())['stamp'] is None
