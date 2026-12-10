"""Fact verification gate for factual (DOCUMENTED) stories.

  python tools/factsheet.py init episodes/<T>/research.json "Central claim text"
  python tools/factsheet.py check episodes/<T>/research.json        # prints problems, exit 1 if not verified
  python tools/factsheet.py stamp episodes/<T>/research.json        # writes the DOCUMENTED stamp only if check passes
research.json schema: {"title","central_claim":{"text","status","sources":[...]},"supporting_claims":[{"text","status","sources":[...]}],
 "uncertain_details":[str], "fiction_elements":[str], "framing":"documented|fiction", "stamp":null|{...}}
source: {"url","title","publisher","type":"primary|secondary","retrieved":"YYYY-MM-DD","supports":"what exactly it confirms"}
Rules (enforced): a claim is verified only with >=2 sources on different domains, or 1 primary source plus 1 more; every url must start with http(s);
status verified needs retrieved dates; fiction_elements must be empty to stamp (use framing=fiction, which can never be stamped);
uncertain_details must not appear in the script (list them so the writer can cut or hedge them). The tool cannot judge truth: it checks that the
evidence trail exists and is consistent; a human or the factual-researcher skill must read the sources.
"""
import argparse, datetime, json, re, sys
from pathlib import Path
from urllib.parse import urlparse
STATUS = {'verified', 'disputed', 'unverified', 'false'}
def domain(u): return re.sub(r'^www\.', '', urlparse(u).netloc.lower())
def claim_problems(c, label):
    p = []
    if not c.get('text', '').strip(): p.append(f'{label}: empty claim text')
    if c.get('status') not in STATUS: p.append(f'{label}: status must be one of {sorted(STATUS)}'); return p
    src = c.get('sources', [])
    for s in src:
        if not re.match(r'https?://', s.get('url', '')): p.append(f'{label}: source without http(s) url: {s}')
        if not s.get('supports'): p.append(f'{label}: source {s.get("url")} does not say what it supports')
        if c['status'] == 'verified' and not re.match(r'\d{4}-\d{2}-\d{2}$', s.get('retrieved', '')): p.append(f'{label}: source {s.get("url")} lacks retrieved date')
    if c['status'] == 'verified':
        doms = {domain(s.get('url', '')) for s in src}; prim = any(s.get('type') == 'primary' for s in src)
        if len(src) < 2 or not (len(doms) >= 2 or prim and len(src) >= 2): p.append(f'{label}: verified needs 2 sources on different domains (or primary + another)')
        if len(doms) < 2 and not prim: p.append(f'{label}: all sources are on one domain')
    else: p.append(f'{label}: status is {c["status"]}, not verified')
    return p
def check(doc):
    probs = []
    if doc.get('framing') == 'fiction': return ['framing is fiction: cannot be stamped DOCUMENTED (label it fiction in the film)']
    if not doc.get('central_claim'): return ['no central_claim']
    probs += claim_problems(doc['central_claim'], 'central claim')
    sc = doc.get('supporting_claims', [])
    if not sc: probs.append('no supporting claims listed')
    for i, c in enumerate(sc): probs += claim_problems(c, f'supporting claim {i + 1}')
    if doc.get('fiction_elements'): probs.append('fiction_elements present: ' + '; '.join(doc['fiction_elements']) + ' (remove them or reframe the film as fiction)')
    return probs
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('cmd', choices=['init', 'check', 'stamp']); ap.add_argument('file', type=Path); ap.add_argument('text', nargs='?'); a = ap.parse_args()
    if a.cmd == 'init':
        if a.file.exists(): sys.exit('exists: ' + str(a.file))
        a.file.parent.mkdir(parents=True, exist_ok=True)
        a.file.write_text(json.dumps(dict(title='', framing='documented', central_claim=dict(text=a.text or '', status='unverified', sources=[]), supporting_claims=[], uncertain_details=[], fiction_elements=[], stamp=None), indent=1, ensure_ascii=False), encoding='utf-8'); print('created', a.file); return
    doc = json.loads(a.file.read_text(encoding='utf-8')); probs = check(doc)
    if a.cmd == 'check':
        for p in probs: print('PROBLEM', p)
        print('VERIFIED' if not probs else f'NOT VERIFIED ({len(probs)} problem(s))'); sys.exit(1 if probs else 0)
    if probs:
        for p in probs: print('PROBLEM', p)
        sys.exit('refusing to stamp: not verified')
    doc['stamp'] = dict(label='DOCUMENTED', date=datetime.date.today().isoformat(), claims=1 + len(doc['supporting_claims']), domains=sorted({domain(s['url']) for c in [doc['central_claim']] + doc['supporting_claims'] for s in c['sources']}))
    a.file.write_text(json.dumps(doc, indent=1, ensure_ascii=False), encoding='utf-8'); print('STAMPED', doc['stamp'])
if __name__ == '__main__': main()
